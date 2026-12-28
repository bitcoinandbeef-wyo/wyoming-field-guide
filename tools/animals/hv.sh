cd /root/work; K="elk muledeer pronghorn moose bison bighorn mtngoat blackbear grizzly cougar"
HR=.17 node hview.js 1.35 .08 72 $K && cp /tmp/mv.ppm /tmp/a.ppm; HR=.17 node hview.js .6 .1 72 $K >/dev/null && cp /tmp/mv.ppm /tmp/b.ppm; python3 -c "
import cv2,numpy as np
cv2.imwrite('/tmp/hv.jpg',np.vstack([cv2.imread('/tmp/a.ppm'),cv2.imread('/tmp/b.ppm')]))"
