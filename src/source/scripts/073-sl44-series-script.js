
function sl44ProgressTitles(known,owned,upcoming){const seen=new Set();return (known.length?known:owned).filter(t=>{const key=seriesTitleNorm(t);if(!key||seen.has(key)||upcoming.some(u=>seriesTitleMatch(t,u)))return false;seen.add(key);return true})}

