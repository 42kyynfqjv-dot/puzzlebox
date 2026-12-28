// Authoring format for a player commission. The opening, scene in the
// middle and last line travel together. A setting may supply a more
// personal version of the public incident. No clue, solution or room IDs.
export const themes=['ink','trade','stage','school','home','draw','trust','voice'];
export function commissions(text){
  const seen=new Set();
  return text.trim().split('\n').map(row=>{
    const [id,theme,arrival,turn,coda,incident,...rest]=row.split('|');
    if(!id||seen.has(id)||!themes.includes(theme)||rest.length||
      ![arrival,turn,coda].every(line=>line&&line.trim()===line)||!(/\byou(?:r|rs)?\b/i.test(arrival)))
      throw Error('Incomplete commission '+id);
    seen.add(id);
    return {id,theme,arrival,turn,coda,...(incident?{incident}:{})};
  });
}
