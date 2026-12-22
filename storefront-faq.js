/* Sold By Santana storefront FAQ
 * Edit the question triggers and English/Spanish answers below, then publish this file.
 * Matched FAQs are answered in the browser before any AI request is made.
 */
(function(){
  let faqs=[
    {
      id:"about-sold-by-santana",
      triggers:{en:["what is sold by santana","who is sold by santana","what does sold by santana do"],es:["que es sold by santana","quien es sold by santana","que hace sold by santana"]},
      answer:{
        en:"Sold By Santana is Enrique Santana’s hands-on resale service. He researches items, creates professional photos with lighting suited to the app, writes detailed descriptions, and shares listings through his network to sell for other people. The free self-posting area is an extra option for people who want to list their own items.",
        es:"Sold By Santana es el servicio de reventa personalizado de Enrique Santana. Él investiga los artículos, toma fotos profesionales con iluminación adecuada para cada aplicación, escribe descripciones detalladas y comparte los anuncios con su red de contactos para vender artículos de otras personas. El espacio gratuito para publicar por cuenta propia es una opción adicional."
      }
    },
    {
      id:"browse-shop",
      triggers:{en:["how do i browse the shop","how can i shop","how do i see the listings","browse the shop"],es:["como exploro la tienda","como puedo comprar","como veo los anuncios","explorar la tienda"]},
      answer:{
        en:"Go to SoldBySantana.com and open the Shop. If prompted, sign in or create a free account to see the full marketplace.",
        es:"Entra a SoldBySantana.com y abre la tienda. Si te lo pide, inicia sesión o crea una cuenta gratis para ver todo el mercado."
      }
    },
    {
      id:"how-to-sell",
      triggers:{en:["how can i sell an item","how do i sell","i want to sell something","sell an item"],es:["como puedo vender un articulo","como vendo","quiero vender algo","vender un articulo"]},
      answer:{
        en:"You can post your own listing for free, or ask Santana about his hands-on service for researching, photographing, describing, and sharing items for sale.",
        es:"Puedes publicar tu propio anuncio gratis o preguntarle a Santana sobre su servicio personalizado para investigar, fotografiar, describir y compartir artículos en venta."
      }
    },
    {
      id:"self-posting-cost",
      triggers:{en:["is it free to post","does it cost to post","free self posting","is posting free"],es:["es gratis publicar","cuesta publicar","publicar gratis","publicacion gratuita"]},
      answer:{
        en:"Yes. Self-posting is free for members.",
        es:"Sí. Publicar por cuenta propia es gratis para los miembros."
      }
    },
    {
      id:"commission",
      triggers:{en:["do you charge commission","is there a commission","commission fee"],es:["cobran comision","hay comision","tarifa de comision"]},
      answer:{
        en:"The saved business information says there is no commission. Optional listing services have their own fees.",
        es:"La información guardada del negocio indica que no hay comisión. Los servicios opcionales para anuncios tienen sus propias tarifas."
      }
    },
    {
      id:"santana-posts-it",
      triggers:{en:["santana posts it for me","five dollar listing service","what does the 5 dollar service include","listing service cost"],es:["santana publica por mi","servicio de cinco dolares","que incluye el servicio de 5 dolares","cuanto cuesta el servicio de anuncios"]},
      answer:{
        en:"Santana’s service costs $5 per listing and includes writing the listing and sharing it to Facebook Marketplace. Buyer-message or negotiation help may cost extra; ask Santana for a quote.",
        es:"El servicio de Santana cuesta $5 por anuncio e incluye redactarlo y compartirlo en Facebook Marketplace. La ayuda con mensajes de compradores o negociaciones puede tener un costo adicional; pídele una cotización a Santana."
      }
    },
    {
      id:"build-my-ad-pricing",
      triggers:{en:["how much is build my ad","build my ad price","price for one ad","price for ten ads"],es:["cuanto cuesta crear mi anuncio","precio de crear mi anuncio","precio de un anuncio","precio de diez anuncios"]},
      answer:{
        en:"The saved prices are $3 for one ad, $5 for two, or $20 for ten. Check the Build My Ad page for current pricing.",
        es:"Los precios guardados son $3 por un anuncio, $5 por dos o $20 por diez. Consulta la página Crear mi anuncio para ver los precios actuales."
      }
    },
    {
      id:"buyer-message-help",
      triggers:{en:["help answering buyers","help with buyer messages","help negotiating","negotiate with buyers"],es:["ayuda para responder compradores","ayuda con mensajes de compradores","ayuda para negociar","negociar con compradores"]},
      answer:{
        en:"Santana may be able to help with buyer messages or negotiations for an additional quoted fee. Contact him for details.",
        es:"Santana puede ayudarte con mensajes de compradores o negociaciones por una tarifa adicional cotizada. Comunícate con él para más detalles."
      }
    },
    {
      id:"current-inventory",
      triggers:{en:["what items are available","what do you have for sale","current listings","what is in stock"],es:["que articulos estan disponibles","que tienes a la venta","anuncios actuales","que hay disponible"]},
      answer:{
        en:"Items and prices can change. Check the Shop listings for the latest availability and details.",
        es:"Los artículos y precios pueden cambiar. Consulta los anuncios de la tienda para ver la disponibilidad y los detalles más recientes."
      }
    },
    {
      id:"contact-seller",
      triggers:{en:["how do i contact a seller","message the seller","contact a seller"],es:["como contacto a un vendedor","como le escribo al vendedor","contactar al vendedor"]},
      answer:{
        en:"Use the contact option shown on the listing. If you can’t find one, contact Santana through the website for help.",
        es:"Usa la opción de contacto que aparece en el anuncio. Si no la encuentras, comunícate con Santana por medio del sitio web para pedir ayuda."
      }
    },
    {
      id:"seller-view",
      triggers:{en:["what is seller view","seller view dashboard","what does seller view show"],es:["que es seller view","panel seller view","que muestra seller view"]},
      answer:{
        en:"Seller View is a private dashboard where you can check activity on your listings, such as views, saves, and messages. Sign in to see your own activity: https://www.soldbysantana.com/seller-view/",
        es:"Seller View es un panel privado donde puedes consultar la actividad de tus anuncios, como visitas, guardados y mensajes. Inicia sesión para ver tu actividad: https://www.soldbysantana.com/seller-view/"
      }
    },
    {
      id:"seller-view-vs-my-listings",
      triggers:{en:["seller view same as my listings","difference between seller view and my listings","seller view versus my listings"],es:["seller view es lo mismo que mis anuncios","diferencia entre seller view y mis anuncios","seller view o mis anuncios"]},
      answer:{
        en:"No. Seller View shows activity on your listings. My Listings is where you view or manage your listings.",
        es:"No. Seller View muestra la actividad de tus anuncios. Mis anuncios es donde puedes ver o administrar tus publicaciones."
      }
    },
    {
      id:"translator",
      triggers:{en:["english spanish translator","where is the translator","how do i use the translator"],es:["traductor de ingles y espanol","donde esta el traductor","como uso el traductor"]},
      answer:{
        en:"Open the English–Spanish Translator and tap the microphone to speak: https://www.soldbysantana.com/talk/",
        es:"Abre el traductor de inglés y español y toca el micrófono para hablar: https://www.soldbysantana.com/talk/"
      }
    },
    {
      id:"video-ad-builder",
      triggers:{en:["make a video commercial","video ad builder","create a video ad"],es:["hacer un comercial en video","creador de anuncios en video","crear un anuncio en video"]},
      answer:{
        en:"The site has a video ad builder for members. Open it to see its current options: https://www.soldbysantana.com/member/ad-builder/",
        es:"El sitio tiene un creador de anuncios en video para miembros. Ábrelo para ver las opciones actuales: https://www.soldbysantana.com/member/ad-builder/"
      }
    },
    {
      id:"shipping-returns-payments",
      triggers:{en:["do you offer shipping","what is the return policy","how do payments work","shipping returns payments"],es:["ofrecen envio","cual es la politica de devoluciones","como funcionan los pagos","envios devoluciones pagos"]},
      answer:{
        en:"Shipping, returns, and payment arrangements can vary by listing and seller. Check the listing details and confirm directly with the seller before making a deal.",
        es:"Los envíos, las devoluciones y los acuerdos de pago pueden variar según el anuncio y el vendedor. Revisa los detalles y confirma directamente con el vendedor antes de cerrar el trato."
      }
    }
  ];
  const normalize=value=>String(value||"").toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[¿?¡!.,;:()[\]{}]/g," ").replace(/\s+/g," ").trim();
  window.SBS_STOREFRONT_FAQS=faqs;
  window.SBS_MATCH_STOREFRONT_FAQ=function(question){
    const q=normalize(question);
    if(!q)return null;
    // Prioritize hiring Santana over generic self-posting FAQ matches.
    // Only route to free posting when the visitor explicitly asks to post it themselves.
    const selfPost=/\b(myself|yourself|on my own|by myself|self posting|self post|post it myself|publicar yo mismo|por mi cuenta)\b/i.test(q);
    const asksService=/\b(santana|hire|hiring|him|he|for me|do it for me|his network|his marketplace|his website|contratar|por mi|enrique)\b/i.test(q);
    const asksWork=/\b(sell(?:ing)?|sale|post(?:ing|ed)?|list(?:ing|ings)?|marketplace|website|photo(?:s)?|picture(?:s)?|research|description(?:s)?|item(?:s)?|promot(?:e|ing|ion)|shar(?:e|ing)|vender|publicar|foto(?:s)?|investigar|descripcion|anuncio)\b/i.test(q);
    const asksPrice=/\b(how much|what does|what do i pay|pay him|charge|charges|cost|price|fee|pricing|quote|cuanto|cobra|precio|costo)\b/i.test(q);
    if(!selfPost && asksService && (asksWork || asksPrice)){
      const spanish=/\b(cuanto|cobra|precio|costo|contratar|publicar|anuncio|por mi)\b/i.test(q);
      return spanish
        ?"Santana ofrece un servicio personalizado: investiga el artículo, ayuda con fotos profesionales, prepara la descripción y promociona el anuncio en su red de compradores. Crear y compartir un anuncio en Facebook Marketplace cuesta $5 por publicación. La fotografía, la gestión de compradores y otros servicios pueden requerir una cotización adicional. Abre Herramientas y elige Mensaje a Santana."
        :"Santana helps sell your item by researching its value, preparing professional photos and a detailed description, and promoting it to his buyer network. His $5-per-listing service covers writing the listing and sharing it to Facebook Marketplace. Photography, handling buyers, and other hands-on services may need a separate quote. Open Tools and choose Message Santana for the exact price.";
    }
    const priceIntent=/\b(how much|how many dollars|what(?:'s| is) (?:the )?(?:cost|price|fee)|cost|charge|charges|pricing|quote|cuanto cuesta|cuanto cobra|precio|costo)\b/i.test(q);
    const serviceIntent=/\b(santana|listing|listings|post|posting|item|ad|photos?|pictures?|photograph|description|research|anuncio|publicar|fotos?|descripcion|investigar)\b/i.test(q);
    if(!selfPost && priceIntent && serviceIntent){
      return "Santana's listing service is $5 per item for writing the description and sharing it on Facebook Marketplace. For professional photography, research, and other services, open Tools and choose Message Santana for a quote.";
    }
    for(const faq of faqs){
      for(const lang of ["en","es"]){
        for(const trigger of faq.triggers[lang]){
          const phrase=normalize(trigger);
          if(q.includes(phrase)||(q.length>=10&&phrase.includes(q))){
            const spanish=lang==="es"||/[¿¡ñáéíóú]/i.test(question)||/\b(que|como|donde|cuanto|quien|necesito|quiero|puedo|es|hay|tienen)\b/i.test(q);
            return faq.answer[spanish?"es":"en"];
          }
        }
      }
    }
    return null;
  };
  window.SBS_SET_STOREFRONT_FAQS=function(rows){
    if(!Array.isArray(rows))return;
    const next=rows.filter(f=>f&&typeof f.id==='string').map(f=>({
      id:f.id,
      triggers:{en:Array.isArray(f.en?.questions)?f.en.questions:(f.triggers?.en||[]),es:Array.isArray(f.es?.questions)?f.es.questions:(f.triggers?.es||[])},
      answer:{en:f.en?.answer||f.answer?.en||'',es:f.es?.answer||f.answer?.es||''}
    })).filter(f=>f.answer.en&&f.answer.es);
    if(!next.length)return;
    faqs=next;
    window.SBS_STOREFRONT_FAQS=faqs;
  };
  if(['www.soldbysantana.com','soldbysantana.com'].includes(location.hostname)){
    fetch('https://ace-brain.onrender.com/api/ace-storefront/faqs',{cache:'no-store'})
      .then(response=>response.ok?response.json():null)
      .then(data=>{if(data&&Array.isArray(data.faqs))window.SBS_SET_STOREFRONT_FAQS(data.faqs);})
      .catch(()=>{});
  }
})();