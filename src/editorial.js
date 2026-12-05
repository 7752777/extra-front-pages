// A correction reports the evidence AGAINST a fictional claim; it never makes that claim true.
export function printedCard(run, card) {
  if (run.angles?.[card.id] !== 'debunk' || run.evidence[card.id] !== 2 || card.truth) return card;
  return {...card, originalTruth:false, truth:true, title:`核查：${card.title}，说法不成立`,
    body:`来稿声称“${card.title}”。两条路径均不支持这一说法。${card.evidence.join(' ')} 本报刊登的是核查结论，而非原来的传言。`,
    briefBody:`核查结论：“${card.title}”不成立。两条路径均已查验，不应把情境传言当成历史事实。`,
    value:Math.round(card.value*.82)+4, risk:Math.max(4,Math.round(card.risk*.45)), sensitiveText:null, editorialText:null};
}
