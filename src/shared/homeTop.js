// The top of the app's home page. Must match `homeTop` in the app's lib/appControls.ts.
export const SEARCH_HEIGHT = { min: 40, max: 72, standard: 56 } // on a phone 375 points wide

export const HOME_TOP = { titleColor: '', searchHeight: SEARCH_HEIGHT.standard } // an empty color means the app's red

export const homeTopProblems = (h) =>
  (h.titleColor && !/^#[0-9a-f]{6}$/i.test(h.titleColor)) || !(h.searchHeight >= SEARCH_HEIGHT.min && h.searchHeight <= SEARCH_HEIGHT.max)
    ? ['Check the title colour and search bar height in “Top of the home page”']
    : []
