/**
 * Fixed brand names. Contact details, social links and exchange rates are edited in the admin
 * (Site settings) and read with getSiteSettings / useSettings.
 */
export const config = {
  /** Short name: page titles, emails, admin */
  brand: 'PRO Realty',
  /** As written in the logo */
  brandFull: 'PRO Real Estate Agency',
  /**
   * The office as Google Maps finds it (contact page map): the agency's Google business listing
   * (14 General Babayan St), so the map shows its name and reviews. The street address alone was
   * not found and fell back to the city centre.
   */
  officeMapQuery: 'Pro Realty Real Estate Agency Yerevan',
}
