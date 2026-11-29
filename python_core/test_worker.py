import contextlib
import functools
import http.server
import io
import json
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

import worker


class WorkerTests(unittest.TestCase):
    def test_vendor_engine_selection(self):
        for version, broken in [('2000.1.1', True), ('9999.1.1', True), ('9999.1.1', False)]:
            with self.subTest(version=version, broken=broken), tempfile.TemporaryDirectory() as temp:
                package = Path(temp) / 'yt_dlp'
                package.mkdir()
                (package / 'version.py').write_text(f'__version__ = {version!r}', encoding='utf-8')
                (package / '__init__.py').write_text('raise RuntimeError("broken engine")' if broken else 'from . import version', encoding='utf-8')
                script = 'import sys; from pathlib import Path; import worker; worker.VENDOR_DIR = Path(sys.argv[1]); print(worker.import_yt_dlp().version.__version__)'
                result = subprocess.run([sys.executable, '-c', script, temp], cwd=Path(worker.__file__).parent, text=True, capture_output=True, check=True)
                expected = worker.yt_dlp.version.__version__ if broken else version
                self.assertEqual(result.stdout.strip(), expected)

    def test_unknown_eta_is_not_zero(self):
        with patch.object(worker, 'emit') as emit:
            worker.progress_hook({'status': 'downloading', 'downloaded_bytes': 1})
        self.assertIsNone(emit.call_args.kwargs['eta'])

    def test_time_validation(self):
        self.assertEqual(worker.parse_time('1:02:03'), 3723)
        self.assertEqual(worker.parse_time('95'), 95)
        for value in ['-1', '1:99', 'abc', '1:2:3:4']:
            with self.assertRaises(ValueError):
                worker.parse_time(value)

    def test_quality_ceiling(self):
        formats = [('1080p  FHD', 'a'), ('480p  SD', 'b')]
        self.assertEqual(worker.choose_format(formats, '720p')[1], 'b')
        with self.assertRaises(ValueError):
            worker.choose_format(formats, '240p')
        opts = worker.build_ydl_opts('mp4', 'b', '.', quality_label='480p')
        self.assertNotIn('/best', opts['format'].replace('/best[height<=480]', ''))
        self.assertNotIn('nocheckcertificate', opts)

    def test_lossless_and_subtitles(self):
        for mode in ['flac', 'wav']:
            self.assertEqual(worker.build_format_list({}, mode)[0][1], 'best')
        opts = worker.build_ydl_opts('mp3', '192', '.', subtitle=True, sub_lang='tr', sub_auto=True)
        self.assertFalse(opts['writesubtitles'])
        self.assertTrue(opts['writeautomaticsub'])
        self.assertEqual(opts['subtitleslangs'], ['tr'])


class MediaIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory(prefix='itchy-media-test-')
        cls.root = Path(cls.temp.name)
        cls.ffmpeg = worker.ROOT_DIR / 'ffmpeg.exe'
        subprocess.run([str(cls.ffmpeg), '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=320x180:rate=25', '-f', 'lavfi', '-i', 'sine=frequency=440', '-t', '3', '-c:v', 'libx264', '-c:a', 'aac', '-movflags', '+faststart', str(cls.root / 'fixture.mp4')], check=True)
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(cls.root))
        cls.server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.url = f'http://127.0.0.1:{cls.server.server_port}/fixture.mp4'

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join()
        cls.temp.cleanup()

    def test_all_formats_full_and_clip(self):
        for clip in [False, True]:
            for mode in sorted(worker.VIDEO_FORMATS | worker.AUDIO_FORMATS):
                with self.subTest(mode=mode, clip=clip):
                    out = self.root / f'{mode}-{clip}'
                    payload = {'url': self.url, 'mode': mode, 'quality': 'best', 'outdir': str(out)}
                    if clip:
                        payload.update(clipStart='1', clipEnd='2')
                    capture = io.StringIO()
                    with patch.object(worker, 'HISTORY_FILE', self.root / 'history.json'), patch.object(worker, 'STATS_FILE', self.root / 'stats.json'), contextlib.redirect_stdout(capture):
                        worker.command_download(payload)
                    events = [json.loads(line) for line in capture.getvalue().splitlines() if line.startswith('{')]
                    result = next(e for e in events if e['event'] == 'done')
                    path = Path(result['filepath'])
                    self.assertTrue(path.is_file(), result)
                    self.assertEqual(result['record']['filepath'], str(path))
                    self.assertGreater(result['record']['filesize'], 0)
                    if mode != 'audio':
                        self.assertEqual(path.suffix, '.' + mode)
                    probe = subprocess.run([str(worker.ROOT_DIR / 'ffprobe.exe'), '-v', 'error', '-show_entries', 'format=duration:stream=codec_name', '-of', 'json', str(path)], capture_output=True, text=True, check=True)
                    data = json.loads(probe.stdout)
                    duration = float(data['format']['duration'])
                    self.assertAlmostEqual(duration, 1 if clip else 3, delta=.3)


if __name__ == '__main__':
    unittest.main()
