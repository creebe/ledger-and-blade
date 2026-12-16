import { weekBases } from './story-check';
const b = weekBases(5);
console.log(b.filter(s=>s.flags.bank_paid_loan).map(s=>({slip:!!s.flags.vorn_slip, backer:s.start?.backer, loan:s.loans[0]?.principal, ost:s.factions.ostranders.standing})));
console.log('loan>=200 & ost>=15 and no bank_paid', b.filter(s=>!s.flags.bank_paid_loan && (s.loans[0]?.principal??0)>=200).map(s=>s.factions.ostranders.standing).join(','));
