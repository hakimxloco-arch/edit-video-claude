"""Jadual babak video 45s (dikongsi Blender, penggabung, audio). Masa ikut brief: 0-5 hook, 5-17 rumah, 17-29 gym, 29-38 banding, 38-45 penutup."""
FPS45=24; F=lambda t:int(round(t*FPS45))
END45=45.0
S3=[('stand',0,2.4,'gym'),('curl',5,8.7,'home'),('press',11.4,14.3,'home'),('lunge',14.3,17,'home'),('run',17,20.4,'gym'),('squat',20.4,23.2,'gym'),('bench',23.2,25.8,'gym'),('cmp',29,38,'gym'),('point',41.0,45,'gym')]
SH3=[dict(n=n,a=F(a),b=F(b),set=s,**({'night':12.6} if n=='press' else {})) for n,a,b,s in S3]
