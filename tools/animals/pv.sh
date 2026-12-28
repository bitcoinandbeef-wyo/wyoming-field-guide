cd /root/work; node pview.js 1.35 .08 ${1:-90} wolf coyote redfox bobcat && cp /tmp/mv.ppm /tmp/a.ppm; node pview.js .55 .12 ${1:-90} wolf coyote redfox bobcat && cp /tmp/mv.ppm /tmp/b.ppm; python3 -c "
import cv2,numpy as np
cv2.imwrite('/tmp/pv.jpg',np.vstack([cv2.imread('/tmp/a.ppm'),cv2.imread('/tmp/b.ppm')]))"
