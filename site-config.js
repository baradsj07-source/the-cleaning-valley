
/* THE CLEANING VALLEY - CENTRAL SITE CONFIG */

const TCV_CONFIG = {
  whatsappNumber: "447767905631",
  phoneNumber: "+447767905631",
  brandName: "The Cleaning Valley"
};

/* Generate WhatsApp links */
function tcvWhatsAppLink(message = "Hello The Cleaning Valley, I would like to enquire about your cleaning services.") {
  const number = TCV_CONFIG.whatsappNumber;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/* Automatically update existing WhatsApp links */
document.addEventListener("DOMContentLoaded", function () {

  document.querySelectorAll('a[href*="wa.me"], a[href*="whatsapp.com"]').forEach(function (link) {

    let message = "Hello The Cleaning Valley, I would like to enquire about your cleaning services.";

    try {
      const oldURL = new URL(link.href);
      message = oldURL.searchParams.get("text") || message;
    } catch (error) {}

    link.href = tcvWhatsAppLink(message);
  });

});
