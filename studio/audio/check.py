# Objective check of the audio: loudness, clipping, dead air, tone/noise balance and tempo.
import sys,librosa,numpy as np
for f in sys.argv[1:]:
    y,sr=librosa.load(f,sr=22050); r=librosa.feature.rms(y=y)[0]; t=librosa.times_like(r,sr=sr)
    print(f.split('/')[-1] if 'raw' in f else f, f"{len(y)/sr:.1f}s peak {abs(y).max():.2f} rms {r.mean():.3f} silent {100*(r<.004).mean():.0f}% flatness {librosa.feature.spectral_flatness(y=y).mean():.4f} centroid {librosa.feature.spectral_centroid(y=y,sr=sr).mean():.0f}Hz tempo {float(np.atleast_1d(librosa.beat.beat_track(y=y,sr=sr)[0])[0]):.0f}")
    print("  per 2s:",[round(float(r[(t>=k)&(t<k+2)].mean()),3) for k in range(0,int(len(y)/sr),2)])
