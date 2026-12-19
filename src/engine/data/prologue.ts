// The prologue: a few pages read before the first new guild, setting the scene.
// Told by the narrator, not by a character, so it may say what any Varrow
// resident would already know (docs/STORY.md §6b). Shown once per device and
// kept a tap away on the title and start screens.

export interface ProloguePage {
  title: string;
  paragraphs: string[];
}

export const PROLOGUE: ProloguePage[] = [
  {
    title: 'The Debt',
    paragraphs: [
      "Twenty-two years ago, the old king lost a war. The treaty that ended it makes the Crown, the king's government, repay four million silver to Ostrander's, a foreign bank that paid for the winning army, over fifty years. The Crown pays the bank 20,000 silver four times a year, and twenty-eight years of payments are left.",
      'If the Crown misses a payment, the bank may collect however it likes, starting with whatever Crown property it chooses. To keep paying, the Crown has already sold the royal forests and most of the silver dishes and candlesticks in the royal palaces. It also sold the river tolls to the bank for a single sum. The bank now keeps the tolls, so they no longer help the Crown pay. The next payment is due in a few weeks.',
    ],
  },
  {
    title: 'Varrow',
    paragraphs: [
      'Varrow is the capital, a port on a river. A chain across the river stops every ship until it pays its toll. Below the city walls is the Lower Town, a poor district of porters and small traders. Their taxes go to the bank. They are angry about it.',
      'Everyone in Varrow owes someone money, so there is plenty of paid work for a guild that can fight.',
    ],
  },
  {
    title: 'The Guilds',
    paragraphs: [
      "The treaty also cut the Crown's army down to almost nothing. Its work is now done by guilds for hire. A guild needs a guild license from the Treasury, the Crown office that runs the realm's money.",
      "Licensed guilds chase debts, guard the Crown's payments on the road, clear out areas under the Lower Town, and pretty much any other job that someone will pay for. A guild sends its people out in squads and splits the pay. Some guilds last for years, some don't.",
    ],
  },
  {
    title: 'Your Guild',
    paragraphs: [
      'This morning the Treasury gave you a guild license. You have a drafty hall on Tallow Street and a few people who expect to be paid every week. You borrowed the money for the hall from the lender, a group of city merchants.',
      'Your job is to pay your bills and keep as many of your people alive as you can. Who backed your guild, and the state of the city this season, decide how your game starts.',
    ],
  },
];
