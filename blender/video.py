# Tanitim videosu: araclar/video.mjs'in karelerini, yazilarini ve sesini tek MP4 yapar.
# blender -b --factory-startup --python blender/video.py -- tr
import bpy, json, os, sys
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); V = os.path.join(KOK, 'magaza', 'video'); dil = sys.argv[sys.argv.index('--') + 1]; K = os.path.join(V, 'kareler', dil)
plan = json.load(open(os.path.join(V, 'plan.json'), encoding='utf8')); s = bpy.context.scene; r = s.render
r.fps = plan['fps']; r.resolution_x, r.resolution_y, r.resolution_percentage = 1920, 1080, 100; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
se = s.sequence_editor_create(); l = se.strips if hasattr(se, 'strips') else se.sequences; f = 1
for ad, n in plan['plan']:
    c = l.new_image(ad, os.path.join(K, f'{ad}_0000.jpg'), 1, f)
    for i in range(1, n): c.elements.append(f'{ad}_{i:04d}.jpg')
    y = os.path.join(V, 'kareler', f'yazi_{dil}_{ad}.png')
    if os.path.exists(y):
        gec = 26 if ad == 'son' else 10; b = f + (12 if ad == 'son' else 8); t = l.new_image('y_' + ad, y, 2, b); t.frame_final_duration = n - (12 if ad == 'son' else 16); t.blend_type = 'ALPHA_OVER'; e = t.frame_final_end
        for kare, v in ((b, 0.0), (b + gec, 1.0)) + (() if ad == 'son' else ((e - 8, 1.0), (e, 0.0))): t.blend_alpha = v; t.keyframe_insert('blend_alpha', frame=kare)
    f += n
l.new_sound('ses', os.path.join(V, 'ses.wav'), 3, 1); s.frame_start, s.frame_end = 1, f - 1
im = r.image_settings
if hasattr(im, 'media_type'): im.media_type = 'VIDEO'
im.file_format = 'FFMPEG'; q = r.ffmpeg; q.format = 'MPEG4'; q.codec = 'H264'; q.constant_rate_factor = 'NONE'; q.video_bitrate, q.maxrate, q.buffersize = 12000, 18000, 24000; q.ffmpeg_preset = 'GOOD'; q.gopsize = 30; q.audio_codec = 'AAC'; q.audio_bitrate = 256; q.audio_mixrate = 44100
r.filepath = os.path.join(V, f'tanitim_{dil}.mp4'); r.use_file_extension = False; bpy.ops.render.render(animation=True); print('VIDEO', r.filepath, os.path.getsize(r.filepath) // 1024, 'KB', (f - 1) / r.fps, 'sn')
