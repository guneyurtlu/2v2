const fs = require('fs');
let code = fs.readFileSync('app.js', 'utf8');
code = code.replace(/onblur="sortPhaseAnswers\(\\\\'p1\\\\', ' \+ q \+ '\)"/g, 'onblur="sortPhaseAnswers(\\\'p1\\\', \' + q + \')"');
code = code.replace(/onblur="sortPhaseAnswers\(\\\\'p4\\\\', ' \+ q \+ '\)"/g, 'onblur="sortPhaseAnswers(\\\'p4\\\', \' + q + \')"');
fs.writeFileSync('app.js', code);
