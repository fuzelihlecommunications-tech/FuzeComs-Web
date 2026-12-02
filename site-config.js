/* ==========================================================================
   FUZECOMS — SITE CONFIG
   The ONE place to fill in real details. Everything is optional: while a value
   is empty ("") the site shows a clearly labelled placeholder instead.
   ========================================================================== */
window.FUZE_CONFIG = {

  /* ----- Contact details (shown in footer, menu, contact page) ----- */
  email: "",            // e.g. "hello@yourdomain.co.za"
  phone: "",            // e.g. "+27 00 000 0000"
  location: "",         // e.g. "Johannesburg, South Africa"

  /* ----- Social links (full URLs) ----- */
  social: {
    instagram: "",      // e.g. "https://instagram.com/yourhandle"
    facebook: "",
    linkedin: "",
    tiktok: "",
    x: ""
  },

  /* ----- Enquiry form -----
     Option A (recommended): paste a form endpoint URL (Formspree, Getform, Basin,
     your own server...). The form will POST to it.
     Option B: leave this empty and set `email` above — the form will open the
     visitor's email app with the enquiry pre-filled.
     If both are empty the form validates but tells the visitor it isn't connected yet. */
  formEndpoint: "",

  /* ----- Images -----
     Drop your files into /assets/images/work/ (or anywhere) and put the path here.
     The matching labelled placeholder is replaced automatically.
     Example:  "wardrobe-avenue": "assets/images/work/wardrobe-avenue.jpg"   */
  images: {
    /* Project covers */
    "wardrobe-avenue": "",
    "danko": "",
    "foundation-barbershop": "",
    "mingyun-eggs": "",
    "fuzecoms-events": "",

    /* Danko Is Thank You — website presentation */
    "danko-desktop": "",
    "danko-mobile": "",
    "danko-ui-1": "",
    "danko-ui-2": "",
    "danko-ui-3": "",

    /* Case-study banners (work page) */
    "wardrobe-avenue-banner": "",
    "foundation-barbershop-banner": "",
    "mingyun-eggs-banner": "",
    "fuzecoms-events-banner": "",

    /* Events page photography */
    "events-1": "",
    "events-2": "",
    "events-3": "",
    "events-4": "",

    /* Other */
    "about-sa": "",
    "about-people": "",
    "insights-feature": "",
    "insights-1": "", "insights-2": "", "insights-3": "",
    "insights-4": "", "insights-5": "", "insights-6": "",
    "service-1": "", "service-2": "", "service-3": "",
    "service-4": "", "service-5": "", "service-6": ""
  }
};
