/** A question that can be asked about many places. It reads "100 {who} in Poland. How many {ask}?" */
export type Topic = { id: string; who: string; ask: string } & (
  | { from: 'eurostat'; data: string; filters: Record<string, string> }
  | { from: 'worldbank'; data: string }
)

const eurostat = (id: string, who: string, ask: string, data: string, filters: Record<string, string>): Topic => ({
  id, who, ask, from: 'eurostat', data, filters,
})

const ONLINE = 'people aged 16 to 74'
const online = (id: string, ask: string, indicator: string, data = 'isoc_ci_ac_i') =>
  eurostat(id, ONLINE, ask, data, { indic_is: indicator, unit: 'PC_IND', ind_type: 'IND_TOTAL' })

const health = (id: string, ask: string, data: string, filters: Record<string, string>) =>
  eurostat(id, 'people aged 15 and over', ask, data, { unit: 'PC', isced11: 'TOTAL', sex: 'T', age: 'TOTAL', ...filters })

const leisure = (id: string, ask: string, data: string, filters: Record<string, string>) =>
  eurostat(id, 'people aged 16 and over', ask, data, { unit: 'PC', isced11: 'TOTAL', sex: 'T', age: 'Y_GE16', ...filters })

const home = (id: string, ask: string, data: string, filters: Record<string, string>) =>
  eurostat(id, 'people', ask, data, { unit: 'PC', rskpovth: 'TOTAL', ...filters })

const world = (id: string, who: string, ask: string, data: string): Topic => ({ id, who, ask, from: 'worldbank', data })

export const TOPICS: Topic[] = [
  health('smoke', 'smoke every day', 'hlth_ehis_sk1e', { smoking: 'SM_DAY' }),
  health('drink-daily', 'drink alcohol every day', 'hlth_ehis_al1e', { frequenc: 'DAY' }),
  health('no-alcohol', 'drank no alcohol in the past year', 'hlth_ehis_al1e', { frequenc: 'NVR_NM12' }),
  health('no-fruit', 'eat no fruit or vegetables on a typical day', 'hlth_ehis_fv3e', { n_portion: '0' }),
  health('five-a-day', 'eat five portions of fruit and vegetables a day', 'hlth_ehis_fv3e', { n_portion: 'GE5' }),
  health('walk', 'walk or cycle for at least 30 minutes a day', 'hlth_ehis_pe6e', {}),

  leisure('cinema', 'went to the cinema in the past year', 'ilc_scp03', { acl00: 'AC521', frequenc: 'GE1' }),
  leisure('live-show', 'saw a play, concert or other live show in the past year', 'ilc_scp03', { acl00: 'AC522A', frequenc: 'GE1' }),
  leisure('museum', 'visited a museum, gallery or historic site in the past year', 'ilc_scp03', { acl00: 'AC523H', frequenc: 'GE1' }),
  leisure('sports-event', 'went to watch a sports event in the past year', 'ilc_scp03', { acl00: 'AC525', frequenc: 'GE1' }),
  leisure('make-art', 'made no music, painting or other art of their own in the past year', 'ilc_scp07', { frequenc: 'NM12' }),
  leisure('volunteer', 'volunteered for an organisation in the past year', 'ilc_scp19', { acl00: 'AC41A' }),
  eurostat('very-healthy', 'people aged 16 and over', 'say their own health is very good', 'hlth_silc_10', { unit: 'PC', quant_inc: 'TOTAL', age: 'Y_GE16', sex: 'T', levels: 'VGOOD' }),

  eurostat('with-parents', 'people aged 25 to 34', 'still live with their parents', 'ilc_lvps08', { unit: 'PC', sex: 'T', age: 'Y25-34' }),
  eurostat('degree', 'people aged 25 to 34', 'have finished higher education', 'edat_lfse_03', { unit: 'PC', sex: 'T', age: 'Y25-34', isced11: 'ED5-8' }),
  eurostat('no-languages', 'people aged 25 to 64', 'know no foreign language at all', 'edat_aes_l21', { unit: 'PC', sex: 'T', age: 'Y25-64', n_lang: '0' }),
  eurostat('three-languages', 'people aged 25 to 64', 'know three or more foreign languages', 'edat_aes_l21', { unit: 'PC', sex: 'T', age: 'Y25-64', n_lang: 'GE3' }),
  home('no-holiday', 'cannot afford a week of holiday away from home', 'ilc_mdes02', { hhcomp: 'TOTAL' }),
  home('surprise-bill', 'could not pay a large unexpected bill', 'ilc_mdes04', { hhcomp: 'TOTAL' }),
  home('flat', 'live in a flat', 'ilc_lvho01', { building: 'FLAT', deg_urb: 'TOTAL' }),
  home('detached', 'live in a detached house', 'ilc_lvho01', { building: 'HOUSE_D', deg_urb: 'TOTAL' }),
  home('mortgage', 'live in a home with a mortgage', 'ilc_lvho02', { hhcomp: 'TOTAL', tenure: 'OWN_L' }),
  home('rent', 'live in a rented home', 'ilc_lvho02', { hhcomp: 'TOTAL', tenure: 'RENT' }),
  home('damp', 'live with a leaking roof, damp or rot', 'ilc_mdho01', { hhcomp: 'TOTAL', sex: 'T', age: 'TOTAL' }),

  online('ai', 'used a generative AI tool in the past three months', 'I_IUAI', 'isoc_ai_iaiu'),
  online('buy-online', 'bought something online in the past three months', 'I_BUY3', 'isoc_ec_ib20'),
  online('delivery', 'ordered restaurant food online in the past three months', 'I_BFDR', 'isoc_ec_ibgs'),
  online('clothes', 'bought clothes or shoes online in the past three months', 'I_BCLOT1', 'isoc_ec_ibgs'),
  online('cosmetics', 'bought cosmetics online in the past three months', 'I_BCBW', 'isoc_ec_ibgs'),
  online('bank', 'use online banking', 'I_IUBK'),
  online('social', 'use social networks', 'I_IUSNET'),
  online('podcast', 'listen to podcasts', 'I_IUPCAST'),
  online('games', 'play or download games online', 'I_IUPDG'),
  online('sell', 'sell things online', 'I_IUSELL'),
  online('email', 'use email', 'I_IUEM'),
  online('news', 'read the news online', 'I_IUNW1'),
  online('course', 'took an online course in the past three months', 'I_IUOLC'),
  online('job', 'looked for a job online in the past three months', 'I_IUJOB'),
  online('streaming', 'watch paid streaming such as Netflix', 'I_IUVOD'),
  online('health-search', 'look up health information online', 'I_IHIF'),
  online('doctor', 'booked a doctor online in the past three months', 'I_IUMAPP'),

  world('internet', 'people', 'use the internet', 'IT.NET.USER.ZS'),
  world('city', 'people', 'live in a town or city', 'SP.URB.TOTL.IN.ZS'),
  world('big-city', 'people', 'live in a metropolis of over a million', 'EN.URB.MCTY.TL.ZS'),
  world('children', 'people', 'are younger than 15', 'SP.POP.0014.TO.ZS'),
  world('over-65', 'people', 'are 65 or older', 'SP.POP.65UP.TO.ZS'),
  world('tobacco', 'people aged 15 and over', 'use tobacco', 'SH.PRV.SMOK'),
  world('farm', 'people with a job', 'work in farming, forestry or fishing', 'SL.AGR.EMPL.ZS'),
  world('self-employed', 'people with a job', 'work for themselves', 'SL.EMP.SELF.ZS'),
  world('electricity', 'people', 'have electricity at home', 'EG.ELC.ACCS.ZS'),
  world('water', 'people', 'have safe drinking water at home', 'SH.H2O.SMDW.ZS'),
  world('cooking', 'people', 'cook with clean fuel instead of wood or coal', 'EG.CFT.ACCS.ZS'),
  world('account', 'people aged 15 and over', 'have a bank or mobile money account', 'FX.OWN.TOTL.ZS'),
  world('migrant', 'people', 'moved there from another country', 'SM.POP.TOTL.ZS'),
  world('poverty', 'people', 'live on less than $3 a day', 'SI.POV.DDAY'),
  world('literacy', 'people aged 15 and over', 'can read and write', 'SE.ADT.LITR.ZS'),
  world('parliament', 'members of parliament', 'are women', 'SG.GEN.PARL.ZS'),
]
