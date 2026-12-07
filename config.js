// ============================================================
//  EINSTELLUNGEN – nur diese Datei musst du anpassen
// ============================================================
window.KALENDER_CONFIG = {
  // Jahr, in dem der Kalender läuft (Dezember dieses Jahres)
  jahr: 2026,

  // Bis zu diesem Tag (einschließlich) sind alle Türchen zu bearbeiten
  abgabeBis: "2027-02-04",

  // Farbige Säulen der Schulzweige hinter dem Gebäude anzeigen (true/false)
  saeulen: true,

  // Zeitraum, in dem das Christkind über die Schule fliegt
  christkind: { von: "2026-12-24", bis: "2026-12-26" },

  // Titel oben auf der Seite
  titel: "KI-Adventkalender",
  untertitel: "Informatik · BORG Linz",

  // Links zu den Microsoft-Forms-Quizzen (Türchen 1–23).
  // In Forms: „Sammeln von Antworten“ → Link kopieren → hier zwischen die "" einfügen.
  // Leere Einträge zeigen „Quiz-Link folgt“.
  forms: {
    1: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUQ0w2RUxCNVA4NFdPWEFSSzdOMTZKSDdBNy4u",
    2: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUQzA0WTdCVEhNUzFHUTNKWFdOSTFMVVZZTC4u",
    3: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUNlZXNUpYNklLSldXQTYwRDNZTlpOTEFRSC4u",
    4: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUN1VEVlVCNDVOQzJFWUVHM0tYMVZRODhFNS4u",
    5: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RURU5IT0IwVlVBUkkwQjVTQlREQUxRWktRSy4u",
    6: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUN1pMV0k4NUE5TlNES1BBSExVRkhEVTBGSS4u",
    7: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUMU0wUloyMjJON1I3TVVPSlQ3SjFJMkdLTy4u",
    8: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUMEVWQ1VBN0pYR1FWNUw4TU5GRk9ENlVLTy4u",
    9: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUMlRROENFSFo5TkxOUzFEOE8yN1pITFBHMC4u",
    10: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUMjZLQlEzQktVUEdPTUZKTjMzUlcxTk9WNy4u",
    11: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUNzBOWlVOUTA4MjNFVzJEWEVCTE85R043Qi4u",
    12: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUMFQ1UklFM0dZUkhMUzVPUjk5Rk5KOTlOVi4u",
    13: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUNDdCT01VOUQxREQxNzAxSUY1TVIxNEhXRi4u",
    14: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RURVNDNlM1VFhYQVNIWVdRUThJNktBRThCQy4u",
    15: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUOTdERFFOMVZMV081VzBIT0lOOEYzWUk5MC4u",
    16: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUNzRZRzA4OUs0NDFFRUM0QTUxWk5NREFDTi4u",
    17: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUOTM4Vzk0RTZOTDRCUDhRMkRGNlBJMVo3VC4u",
    18: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUN0VMVTk5R0IxVU1TNUZTNk84RTMyTldKMy4u",
    19: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RURDYxSjBGOUxXTVo1WllDRTNZUDlBNU9HWi4u",
    20: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUOE1VWlFKT1dHVEJWT1NSODZMRFA5T0dBOC4u",
    21: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUNUdFVDJTM1BWVDcwTVpTVEJOOEcyVEIwVi4u",
    22: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUMU81TU1NQTNINUFNTVYyQU9ETDNIUzQ0Qy4u",
    23: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=dbJaH06NH0mEOe5W5AYfzMyWWKUq3KlOs8h5GEXnl6RUODNaVU1aQU9XMkVYU1JSOFZJMUtKWVk5QS4u"
  }
};
