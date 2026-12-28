cd /root/work; node view.js "$1" $2 nutcracker canadajay raven magpie chickadee bluebird robin yrwarbler tanager junco whitecrown dipper osprey baldeagle redtail crane swan flicker meadowlark grouse && python3 -c "
from PIL import Image;Image.open('/tmp/v.ppm').save('/tmp/v.jpg',quality=88)"
