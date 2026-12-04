// Cloudinary-hulpfunctie: vraagt een verkleinde, geoptimaliseerde versie op.
// f_auto = beste formaat per browser (WebP/AVIF), q_auto = automatische kwaliteit,
// c_limit = nooit vergroten en de verhouding behouden.
// Andere URL's (of URL's die al een transformatie hebben) blijven ongewijzigd.
window.cld = function (url, breedte) {
  if (!url || typeof url !== 'string') return url;
  var marker = '/image/upload/';
  var i = url.indexOf('res.cloudinary.com');
  var j = url.indexOf(marker);
  if (i === -1 || j === -1) return url;
  var rest = url.slice(j + marker.length);
  // Al een transformatie aanwezig? (begint niet met v123/ of een mapnaam) -> laten staan
  if (/^[a-z]{1,3}_[^/]*\//.test(rest)) return url;
  var t = 'f_auto,q_auto,c_limit' + (breedte ? ',w_' + breedte : '');
  return url.slice(0, j + marker.length) + t + '/' + rest;
};

// srcset voor scherpe weergave op mobiel en retina
window.cldSrcset = function (url, breedtes) {
  return breedtes.map(function (b) { return window.cld(url, b) + ' ' + b + 'w'; }).join(', ');
};
