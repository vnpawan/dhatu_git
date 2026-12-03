(function () {
    "use strict";

    const languageIndexes = { en: 0, hi: 1, kn: 2, ta: 3, bn: 4, mr: 5, gu: 6, te: 7, ur: 8, pa: 9 };
    const messages = {
        "Language": ["Language", "भाषा", "ಭಾಷೆ", "மொழி"],
        "Select language": ["Select language", "भाषा चुनें", "ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ", "மொழியைத் தேர்ந்தெடுக்கவும்"],
        "Skip to content": ["Skip to content", "मुख्य सामग्री पर जाएँ", "ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ತೆರಳಿ", "உள்ளடக்கத்திற்குச் செல்க"],
        "Embedded calculator": ["Embedded calculator", "एम्बेड किया गया कैलकुलेटर", "ಎಂಬೆಡ್ ಮಾಡಿದ ಕ್ಯಾಲ್ಕುಲೇಟರ್", "உட்பொதிக்கப்பட்ட கணிப்பான்"],
        "Open full calculator": ["Open full calculator", "पूरा कैलकुलेटर खोलें", "ಪೂರ್ಣ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ತೆರೆಯಿರಿ", "முழு கணிப்பானைத் திறக்கவும்"],
        "Dhatu home": ["Dhatu home", "धातु मुख्य पृष्ठ", "ಧಾತು ಮುಖಪುಟ", "தாது முகப்பு"],
        "METAL TOOLS & REFERENCES": ["METAL TOOLS & REFERENCES", "धातु उपकरण और संदर्भ", "ಲೋಹದ ಉಪಕರಣಗಳು ಮತ್ತು ಉಲ್ಲೇಖಗಳು", "உலோகக் கருவிகள் மற்றும் குறிப்புகள்"],
        "Main navigation": ["Main navigation", "मुख्य नेविगेशन", "ಮುಖ್ಯ ನ್ಯಾವಿಗೇಷನ್", "முதன்மை வழிசெலுத்தல்"],
        "Home": ["Home", "मुखपृष्ठ", "ಮುಖಪುಟ", "முகப்பு"],
        "Calculator": ["Calculator", "कैलकुलेटर", "ಕ್ಯಾಲ್ಕುಲೇಟರ್", "கணிப்பான்"],
        "Alloy library": ["Alloy library", "मिश्रधातु संग्रह", "ಮಿಶ್ರಲೋಹ ಗ್ರಂಥಾಲಯ", "உலோகக் கலவை நூலகம்"],
        "Material data": ["Material data", "सामग्री डेटा", "ವಸ್ತುಗಳ ಮಾಹಿತಿ", "பொருள் தரவு"],
        "Alloy sources": ["Alloy sources", "मिश्रधातु स्रोत", "ಮಿಶ್ರಲೋಹದ ಮೂಲಗಳು", "உலோகக் கலவை ஆதாரங்கள்"],
        "Job sheet": ["Job sheet", "कार्य-पत्रक", "ಕೆಲಸದ ಹಾಳೆ", "வேலைத் தாள்"],
        "Embed tools": ["Embed tools", "एम्बेड उपकरण", "ಎಂಬೆಡ್ ಉಪಕರಣಗಳು", "உட்பொதிக்கும் கருவிகள்"],
        "More references": ["More references", "अधिक संदर्भ", "ಹೆಚ್ಚಿನ ಉಲ್ಲೇಖಗಳು", "மேலும் குறிப்புகள்"],
        "Sourced material data": ["Sourced material data", "स्रोतों सहित सामग्री डेटा", "ಮೂಲಗಳಿರುವ ವಸ್ತುಗಳ ಮಾಹಿತಿ", "ஆதாரங்களுடன் கூடிய பொருள் தரவு"],
        "Density references": ["Density references", "घनत्व संदर्भ", "ಸಾಂದ್ರತೆಯ ಉಲ್ಲೇಖಗಳು", "அடர்த்திக் குறிப்புகள்"],
        "Formula references": ["Formula references", "सूत्र संदर्भ", "ಸೂತ್ರದ ಉಲ್ಲೇಖಗಳು", "சூத்திரக் குறிப்புகள்"],
        "Alloy designation sources": ["Alloy designation sources", "मिश्रधातु नामकरण के स्रोत", "ಮಿಶ್ರಲೋಹದ ಹೆಸರಿನ ಮೂಲಗಳು", "உலோகக் கலவைப் பெயரிடல் ஆதாரங்கள்"],
        "Theoretical estimates only. Verify material data against the relevant standard; this site is not an engineering verification.": ["Theoretical estimates only. Verify material data against the relevant standard; this site is not an engineering verification.", "ये केवल सैद्धांतिक अनुमान हैं। सामग्री डेटा को संबंधित मानक से जाँचें; यह साइट इंजीनियरिंग सत्यापन नहीं है।", "ಇವು ಸೈದ್ಧಾಂತಿಕ ಅಂದಾಜುಗಳು ಮಾತ್ರ. ವಸ್ತುಗಳ ಮಾಹಿತಿಯನ್ನು ಸಂಬಂಧಿತ ಮಾನದಂಡದೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ; ಈ ತಾಣವು ಎಂಜಿನಿಯರಿಂಗ್ ದೃಢೀಕರಣವಲ್ಲ.", "இவை கோட்பாட்டு மதிப்பீடுகள் மட்டுமே. பொருள் தரவைத் தொடர்புடைய தரநிலையுடன் சரிபார்க்கவும்; இந்தத் தளம் பொறியியல் சரிபார்ப்பு அல்ல."],
        "Engineering references · built for metalwork": ["Engineering references · built for metalwork", "इंजीनियरिंग संदर्भ · धातु कार्य के लिए", "ಎಂಜಿನಿಯರಿಂಗ್ ಉಲ್ಲೇಖಗಳು · ಲೋಹದ ಕೆಲಸಕ್ಕಾಗಿ", "பொறியியல் குறிப்புகள் · உலோகப் பணிக்காக"],
        "Dhatu · weight calculator": ["Dhatu · weight calculator", "धातु · वजन कैलकुलेटर", "ಧಾತು · ತೂಕದ ಕ್ಯಾಲ್ಕುಲೇಟರ್", "தாது · எடை கணிப்பான்"],
        "Alloy Compass: Indian & International Equivalents": ["Alloy Compass: Indian & International Equivalents", "Alloy Compass: भारतीय और अंतरराष्ट्रीय समतुल्य", "Alloy Compass: ಭಾರತೀಯ ಮತ್ತು ಅಂತರರಾಷ್ಟ್ರೀಯ ಸಮಾನ ಹೆಸರುಗಳು", "Alloy Compass: இந்திய மற்றும் சர்வதேச இணைப் பெயர்கள்"],
        "From raw metal to tested part.": ["From raw metal to tested part.", "कच्ची धातु से परीक्षण किए गए पुर्ज़े तक।", "ಕಚ್ಚಾ ಲೋಹದಿಂದ ಪರೀಕ್ಷಿತ ಭಾಗದವರೆಗೆ.", "மூல உலோகத்திலிருந்து சோதிக்கப்பட்ட பாகம் வரை."],
        "Dhatu brings practical weight estimates and alloy references together for people who make, specify, and test metal components.": ["Dhatu brings practical weight estimates and alloy references together for people who make, specify, and test metal components.", "धातु के पुर्ज़े बनाने, निर्दिष्ट करने और जाँचने वालों के लिए धातु व्यावहारिक वजन अनुमान और मिश्रधातु संदर्भ एक साथ लाता है।", "ಲೋಹದ ಭಾಗಗಳನ್ನು ತಯಾರಿಸುವ, ನಿರ್ದಿಷ್ಟಪಡಿಸುವ ಮತ್ತು ಪರೀಕ್ಷಿಸುವವರಿಗೆ ಧಾತು ಪ್ರಾಯೋಗಿಕ ತೂಕದ ಅಂದಾಜುಗಳು ಮತ್ತು ಮಿಶ್ರಲೋಹದ ಉಲ್ಲೇಖಗಳನ್ನು ಒಟ್ಟುಗೂಡಿಸುತ್ತದೆ.", "உலோகப் பாகங்களை உருவாக்கி, குறிப்பிட்டு, சோதிப்போருக்கான நடைமுறை எடை மதிப்பீடுகளையும் உலோகக் கலவை குறிப்புகளையும் தாது ஒன்றிணைக்கிறது."],
        "Calculate a component": ["Calculate a component", "पुर्ज़े का वजन निकालें", "ಭಾಗದ ತೂಕ ಲೆಕ್ಕಿಸಿ", "பாகத்தின் எடையைக் கணக்கிடவும்"],
        "Explore alloy library": ["Explore alloy library", "मिश्रधातु संग्रह देखें", "ಮಿಶ್ರಲೋಹ ಗ್ರಂಥಾಲಯವನ್ನು ವೀಕ್ಷಿಸಿ", "உலோகக் கலவை நூலகத்தைப் பாருங்கள்"],
        "Open the standalone calculator page": ["Open the standalone calculator page", "अलग कैलकुलेटर पृष्ठ खोलें", "ಪ್ರತ್ಯೇಕ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಪುಟ ತೆರೆಯಿರಿ", "தனிப்பட்ட கணிப்பான் பக்கத்தைத் திறக்கவும்"],
        "Open the standalone alloy library": ["Open the standalone alloy library", "अलग मिश्रधातु संग्रह खोलें", "ಪ್ರತ್ಯೇಕ ಮಿಶ್ರಲೋಹ ಗ್ರಂಥಾಲಯ ತೆರೆಯಿರಿ", "தனிப்பட்ட உலோகக் கலவை நூலகத்தைத் திறக்கவும்"],
        "Calculator object geometries": ["Calculator object geometries", "कैलकुलेटर में उपलब्ध वस्तुओं की ज्यामितियाँ", "ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ನ ವಸ್ತು ಆಕಾರಗಳು", "கணிப்பானில் உள்ள பொருள் வடிவங்கள்"],
        "Looping technical diagrams of round bar, square bar, flat bar, plate, hex bar, round pipe, hollow section, and angle.": ["Looping technical diagrams of round bar, square bar, flat bar, plate, hex bar, round pipe, hollow section, and angle.", "गोल छड़, चौकोर छड़, फ्लैट बार, प्लेट, षट्कोणीय छड़, गोल पाइप, खोखले सेक्शन और एंगल के तकनीकी चित्रों का लूप।", "ರೌಂಡ್ ಬಾರ್, ಚೌಕ ಬಾರ್, ಫ್ಲಾಟ್ ಬಾರ್, ಪ್ಲೇಟ್, ಷಡ್ಭುಜ ಬಾರ್, ರೌಂಡ್ ಪೈಪ್, ಹಾಲೊ ಸೆಕ್ಷನ್ ಮತ್ತು ಆಂಗಲ್‌ನ ನಿರಂತರ ತಾಂತ್ರಿಕ ಚಿತ್ರಗಳು.", "சுற்று கம்பி, சதுரக் கம்பி, தட்டைக் கம்பி, தகடு, அறுகோணக் கம்பி, சுற்றுக் குழாய், வெற்றுப் பகுதி மற்றும் கோணத்தின் தொடர்ச்சியான தொழில்நுட்ப வரைபடங்கள்."],
        "Calculations run in your browser. Dimensions, prices, and results are not sent to a server. Material and alloy references require human review before engineering use.": ["Calculations run in your browser. Dimensions, prices, and results are not sent to a server. Material and alloy references require human review before engineering use.", "गणनाएँ आपके ब्राउज़र में होती हैं। आयाम, कीमतें और परिणाम सर्वर पर नहीं भेजे जाते। इंजीनियरिंग उपयोग से पहले सामग्री और मिश्रधातु संदर्भों की मानवीय समीक्षा आवश्यक है।", "ಲೆಕ್ಕಾಚಾರಗಳು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ನಡೆಯುತ್ತವೆ. ಅಳತೆಗಳು, ಬೆಲೆಗಳು ಮತ್ತು ಫಲಿತಾಂಶಗಳು ಸರ್ವರ್‌ಗೆ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ. ಎಂಜಿನಿಯರಿಂಗ್ ಬಳಕೆಗೆ ಮೊದಲು ವಸ್ತು ಮತ್ತು ಮಿಶ್ರಲೋಹದ ಉಲ್ಲೇಖಗಳನ್ನು ಮಾನವರು ಪರಿಶೀಲಿಸಬೇಕು.", "கணக்கீடுகள் உங்கள் உலாவியிலேயே நடக்கும். அளவுகள், விலைகள், முடிவுகள் சேவையகத்திற்கு அனுப்பப்படாது. பொறியியல் பயன்பாட்டிற்கு முன் பொருள் மற்றும் உலோகக் கலவை குறிப்புகளை மனிதர் சரிபார்க்க வேண்டும்."],
        "Weight calculator": ["Weight calculator", "वजन कैलकुलेटर", "ತೂಕದ ಕ್ಯಾಲ್ಕುಲೇಟರ್", "எடை கணிப்பான்"],
        "Calculate a metal component": ["Calculate a metal component", "धातु के पुर्ज़े का वजन निकालें", "ಲೋಹದ ಭಾಗದ ತೂಕ ಲೆಕ್ಕಿಸಿ", "உலோகப் பாகத்தின் எடையைக் கணக்கிடவும்"],
        "Choose an alloy family and object shape; your focused calculation sheet opens with these choices.": ["Choose an alloy family and object shape; your focused calculation sheet opens with these choices.", "मिश्रधातु परिवार और वस्तु का आकार चुनें; इन्हीं विकल्पों के साथ गणना पत्र खुलेगा।", "ಮಿಶ್ರಲೋಹದ ಕುಟುಂಬ ಮತ್ತು ವಸ್ತುವಿನ ಆಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ; ಈ ಆಯ್ಕೆಗಳೊಂದಿಗೆ ಲೆಕ್ಕಾಚಾರದ ಹಾಳೆ ತೆರೆಯುತ್ತದೆ.", "உலோகக் கலவை வகையையும் பொருளின் வடிவத்தையும் தேர்ந்தெடுக்கவும்; அந்தத் தேர்வுகளுடன் கணக்கீட்டுத் தாள் திறக்கும்."],
        "Alloy equivalents": ["Alloy equivalents", "मिश्रधातु समतुल्य", "ಮಿಶ್ರಲೋಹದ ಸಮಾನ ಹೆಸರುಗಳು", "உலோகக் கலவை இணைப் பெயர்கள்"],
        "Sourced reference data": ["Sourced reference data", "स्रोत-आधारित संदर्भ डेटा", "ಮೂಲಾಧಾರಿತ ಉಲ್ಲೇಖ ಮಾಹಿತಿ", "ஆதாரமுள்ள குறிப்பு தரவு"],
        "Materials, densities & formulas": ["Materials, densities & formulas", "सामग्री, घनत्व और सूत्र", "ವಸ್ತುಗಳು, ಸಾಂದ್ರತೆ ಮತ್ತು ಸೂತ್ರಗಳು", "பொருட்கள், அடர்த்திகள் மற்றும் சூத்திரங்கள்"],
        "Review starting density values and the geometry assumptions behind each estimate.": ["Review starting density values and the geometry assumptions behind each estimate.", "प्रारंभिक घनत्व मानों और हर अनुमान के पीछे की ज्यामितीय मान्यताओं की समीक्षा करें।", "ಆರಂಭಿಕ ಸಾಂದ್ರತೆಯ ಮೌಲ್ಯಗಳು ಮತ್ತು ಪ್ರತಿ ಅಂದಾಜಿನ ಹಿಂದಿನ ಆಕಾರದ ಊಹೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.", "தொடக்க அடர்த்தி மதிப்புகளையும் ஒவ்வொரு மதிப்பீட்டின் வடிவியல் முன்கணிப்புகளையும் பாருங்கள்."],
        "Browse alloy designation sources": ["Browse alloy designation sources", "मिश्रधातु नामकरण के स्रोत देखें", "ಮಿಶ್ರಲೋಹದ ಹೆಸರಿನ ಮೂಲಗಳನ್ನು ವೀಕ್ಷಿಸಿ", "உலோகக் கலவைப் பெயரிடல் ஆதாரங்களைப் பாருங்கள்"],
        "Contact us:": ["Contact us:", "संपर्क करें:", "ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ:", "எங்களைத் தொடர்புகொள்ள:"],
        "Start with two choices": ["Start with two choices", "दो विकल्पों से शुरू करें", "ಎರಡು ಆಯ್ಕೆಗಳಿಂದ ಪ್ರಾರಂಭಿಸಿ", "இரண்டு தேர்வுகளுடன் தொடங்கவும்"],
        "Pick the family and shape to open the calculation sheet.": ["Pick the family and shape to open the calculation sheet.", "गणना पत्र खोलने के लिए परिवार और आकार चुनें।", "ಲೆಕ್ಕಾಚಾರದ ಹಾಳೆಯನ್ನು ತೆರೆಯಲು ಕುಟುಂಬ ಮತ್ತು ಆಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.", "கணக்கீட்டுத் தாளைத் திறக்க வகையையும் வடிவத்தையும் தேர்ந்தெடுக்கவும்."],
        "Alloy family": ["Alloy family", "मिश्रधातु परिवार", "ಮಿಶ್ರಲೋಹದ ಕುಟುಂಬ", "உலோகக் கலவை வகை"],
        "Choose an alloy family": ["Choose an alloy family", "मिश्रधातु परिवार चुनें", "ಮಿಶ್ರಲೋಹದ ಕುಟುಂಬವನ್ನು ಆಯ್ಕೆಮಾಡಿ", "உலோகக் கலவை வகையைத் தேர்ந்தெடுக்கவும்"],
        "Type of object": ["Type of object", "वस्तु का प्रकार", "ವಸ್ತುವಿನ ಪ್ರಕಾರ", "பொருளின் வகை"],
        "Choose an object type": ["Choose an object type", "वस्तु का प्रकार चुनें", "ವಸ್ತುವಿನ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ", "பொருளின் வகையைத் தேர்ந்தெடுக்கவும்"],
        "Choose an alloy family and object type to continue.": ["Choose an alloy family and object type to continue.", "आगे बढ़ने के लिए मिश्रधातु परिवार और वस्तु का प्रकार चुनें।", "ಮುಂದುವರಿಯಲು ಮಿಶ್ರಲೋಹದ ಕುಟುಂಬ ಮತ್ತು ವಸ್ತುವಿನ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.", "தொடர உலோகக் கலவை வகையையும் பொருளின் வகையையும் தேர்ந்தெடுக்கவும்."],
        "Choose an object type to continue.": ["Choose an object type to continue.", "आगे बढ़ने के लिए वस्तु का प्रकार चुनें।", "ಮುಂದುವರಿಯಲು ವಸ್ತುವಿನ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.", "தொடர பொருளின் வகையைத் தேர்ந்தெடுக்கவும்."],
        "Opening the weight calculator.": ["Opening the weight calculator.", "वजन कैलकुलेटर खोला जा रहा है।", "ತೂಕದ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ತೆರೆಯಲಾಗುತ್ತಿದೆ.", "எடை கணிப்பான் திறக்கப்படுகிறது."],
        "The next page lets you select a specific alloy from the chosen family. All calculations run in this browser.": ["The next page lets you select a specific alloy from the chosen family. All calculations run in this browser.", "अगले पृष्ठ पर चुने हुए परिवार की विशिष्ट मिश्रधातु चुनें। सभी गणनाएँ इसी ब्राउज़र में होती हैं।", "ಮುಂದಿನ ಪುಟದಲ್ಲಿ ಆಯ್ದ ಕುಟುಂಬದಿಂದ ನಿರ್ದಿಷ್ಟ ಮಿಶ್ರಲೋಹವನ್ನು ಆಯ್ಕೆಮಾಡಬಹುದು. ಎಲ್ಲಾ ಲೆಕ್ಕಾಚಾರಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ನಡೆಯುತ್ತವೆ.", "அடுத்த பக்கத்தில் தேர்ந்தெடுத்த வகையிலிருந்து குறிப்பிட்ட உலோகக் கலவையைத் தேர்ந்தெடுக்கலாம். எல்லா கணக்கீடுகளும் இந்த உலாவியிலேயே நடக்கும்."],
        "Choose a broad alloy family and object shape. The matching calculator opens with a starting material you can refine.": ["Choose a broad alloy family and object shape. The matching calculator opens with a starting material you can refine.", "मिश्रधातु का व्यापक परिवार और वस्तु का आकार चुनें। संबंधित कैलकुलेटर एक प्रारंभिक सामग्री के साथ खुलेगा, जिसे आप बदल सकते हैं।", "ವ್ಯಾಪಕ ಮಿಶ್ರಲೋಹ ಕುಟುಂಬ ಮತ್ತು ವಸ್ತುವಿನ ಆಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಹೊಂದುವ ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ನಲ್ಲಿ ಆರಂಭಿಕ ವಸ್ತುವನ್ನು ಬದಲಾಯಿಸಬಹುದು.", "பரந்த உலோகக் கலவை வகையையும் பொருளின் வடிவத்தையும் தேர்ந்தெடுக்கவும். பொருத்தமான கணிப்பான் தொடக்கப் பொருளுடன் திறக்கும்; அதை மாற்றலாம்."],
        "Browse {count} alloy references →": ["Browse {count} alloy references →", "{count} கலவைக் குறிப்புகளைப் பாருங்கள் →", "{count} ಮಿಶ್ರಲೋಹ ಉಲ್ಲೇಖಗಳನ್ನು ವೀಕ್ಷಿಸಿ →", "{count} உலோகக் கலவை குறிப்புகளைப் பாருங்கள் →"],
        "Review shape formulas →": ["Review shape formulas →", "आकार के सूत्र देखें →", "ಆಕಾರದ ಸೂತ್ರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ →", "வடிவச் சூத்திரங்களைப் பாருங்கள் →"],
        "Open an alloy detail page": ["Open an alloy detail page", "मिश्रधातु का विवरण खोलें", "ಮಿಶ್ರಲೋಹದ ವಿವರ ಪುಟ ತೆರೆಯಿರಿ", "உலோகக் கலவை விவரப் பக்கத்தைத் திறக்கவும்"],
        "Select a precise alloy or material": ["Select a precise alloy or material", "विशिष्ट मिश्रधातु या सामग्री चुनें", "ನಿರ್ದಿಷ್ಟ ಮಿಶ್ರಲೋಹ ಅಥವಾ ವಸ್ತುವನ್ನು ಆಯ್ಕೆಮಾಡಿ", "குறிப்பிட்ட உலோகக் கலவை அல்லது பொருளைத் தேர்ந்தெடுக்கவும்"],
        "Choose an alloy…": ["Choose an alloy…", "मिश्रधातु चुनें…", "ಮಿಶ್ರಲೋಹವನ್ನು ಆಯ್ಕೆಮಾಡಿ…", "உலோகக் கலவையைத் தேர்ந்தெடுக்கவும்…"],
        "Jump to all source references": ["Jump to all source references", "सभी स्रोत संदर्भों पर जाएँ", "ಎಲ್ಲಾ ಮೂಲ ಉಲ್ಲೇಖಗಳಿಗೆ ತೆರಳಿ", "அனைத்து ஆதாரக் குறிப்புகளுக்கும் செல்லவும்"],
        "Equivalent designation overview": ["Equivalent designation overview", "समतुल्य नामों का अवलोकन", "ಸಮಾನ ಹೆಸರುಗಳ ಅವಲೋಕನ", "இணையான பெயர்களின் மேலோட்டம்"],
        "Find by alloy, Indian standard, international designation, or family": ["Find by alloy, Indian standard, international designation, or family", "मिश्रधातु, भारतीय मानक, अंतरराष्ट्रीय नाम या परिवार से खोजें", "ಮಿಶ್ರಲೋಹ, ಭಾರತೀಯ ಮಾನದಂಡ, ಅಂತರರಾಷ್ಟ್ರೀಯ ಹೆಸರು ಅಥವಾ ಕುಟುಂಬದ ಮೂಲಕ ಹುಡುಕಿ", "உலோகக் கலவை, இந்தியத் தரநிலை, சர்வதேசப் பெயர் அல்லது வகை மூலம் தேடவும்"],
        "Try 316, IS 2062, Inconel, magnesium…": ["Try 316, IS 2062, Inconel, magnesium…", "316, IS 2062, Inconel, मैग्नीशियम आज़माएँ…", "316, IS 2062, Inconel, ಮೆಗ್ನೀಸಿಯಮ್ ಎಂದು ಪ್ರಯತ್ನಿಸಿ…", "316, IS 2062, Inconel, மக்னீசியம் எனத் தேடவும்…"],
        "Showing all {count} entries.": ["Showing all {count} entries.", "सभी {count} प्रविष्टियाँ दिखाई जा रही हैं।", "ಎಲ್ಲಾ {count} ನಮೂದುಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.", "அனைத்து {count} பதிவுகளும் காட்டப்படுகின்றன."],
        "Showing {visible} of {total} entries.": ["Showing {visible} of {total} entries.", "कुल {total} में से {visible} प्रविष्टियाँ दिखाई जा रही हैं।", "ಒಟ್ಟು {total}ರಲ್ಲಿ {visible} ನಮೂದುಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.", "மொத்தம் {total} பதிவுகளில் {visible} காட்டப்படுகின்றன."],
        "Scroll within the table to compare columns. On smaller screens, swipe horizontally to see the full table.": ["Scroll within the table to compare columns. On smaller screens, swipe horizontally to see the full table.", "स्तंभों की तुलना के लिए तालिका में स्क्रॉल करें। छोटी स्क्रीन पर पूरी तालिका देखने के लिए क्षैतिज रूप से स्वाइप करें।", "ಕಾಲಮ್‌ಗಳನ್ನು ಹೋಲಿಸಲು ಪಟ್ಟಿಯೊಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ. ಚಿಕ್ಕ ಪರದೆಯಲ್ಲಿ ಪೂರ್ಣ ಪಟ್ಟಿಯನ್ನು ನೋಡಲು ಅಡ್ಡವಾಗಿ ಸ್ವೈಪ್ ಮಾಡಿ.", "நெடுவரிசைகளை ஒப்பிட அட்டவணைக்குள் நகர்த்தவும். சிறிய திரைகளில் முழு அட்டவணையைக் காண கிடைமட்டமாக நகர்த்தவும்."],
        "Alloy designation overview table; scroll horizontally to see all columns": ["Alloy designation overview table; scroll horizontally to see all columns", "मिश्रधातु नामों की अवलोकन तालिका; सभी स्तंभों के लिए क्षैतिज स्क्रॉल करें", "ಮಿಶ್ರಲೋಹದ ಹೆಸರುಗಳ ಅವಲೋಕನ ಪಟ್ಟಿ; ಎಲ್ಲಾ ಕಾಲಮ್‌ಗಳನ್ನು ನೋಡಲು ಅಡ್ಡವಾಗಿ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ", "உலோகக் கலவைப் பெயர் மேலோட்ட அட்டவணை; அனைத்து நெடுவரிசைகளையும் காண கிடைமட்டமாக நகர்த்தவும்"],
        "Contact information": ["Contact information", "संपर्क जानकारी", "ಸಂಪರ್ಕ ಮಾಹಿತಿ", "தொடர்புத் தகவல்"],
        "Alloy / grade": ["Alloy / grade", "मिश्रधातु / ग्रेड", "ಮಿಶ್ರಲೋಹ / ಗ್ರೇಡ್", "உலோகக் கலவை / தரம்"],
        "Indian designation": ["Indian designation", "भारतीय नामकरण", "ಭಾರತೀಯ ಹೆಸರು", "இந்தியப் பெயர்"],
        "International equivalents / synonyms": ["International equivalents / synonyms", "अंतरराष्ट्रीय समतुल्य / पर्याय", "ಅಂತರರಾಷ್ಟ್ರೀಯ ಸಮಾನ ಹೆಸರುಗಳು / ಪರ್ಯಾಯಗಳು", "சர்வதேச இணைப் பெயர்கள் / மாற்றுப் பெயர்கள்"],
        "Family": ["Family", "परिवार", "ಕುಟುಂಬ", "வகை"],
        "Refs.": ["Refs.", "संदर्भ", "ಉಲ್ಲೇಖಗಳು", "குறிப்புகள்"],
        "No matching alloys found. Try a different name, designation, or family.": ["No matching alloys found. Try a different name, designation, or family.", "कोई मेल खाती मिश्रधातु नहीं मिली। दूसरा नाम, नामकरण या परिवार आज़माएँ।", "ಹೊಂದುವ ಮಿಶ್ರಲೋಹಗಳು ಸಿಗಲಿಲ್ಲ. ಬೇರೆ ಹೆಸರು, ಪದನಾಮ ಅಥವಾ ಕುಟುಂಬವನ್ನು ಪ್ರಯತ್ನಿಸಿ.", "பொருந்தும் உலோகக் கலவைகள் இல்லை. வேறு பெயர், குறியீடு அல்லது வகையை முயற்சிக்கவும்."],
        "All alloy references": ["All alloy references", "सभी मिश्रधातु संदर्भ", "ಎಲ್ಲಾ ಮಿಶ್ರಲೋಹ ಉಲ್ಲೇಖಗಳು", "அனைத்து உலோகக் கலவை குறிப்புகள்"],
        "Weight Calculator": ["Weight Calculator", "वजन कैलकुलेटर", "ತೂಕದ ಕ್ಯಾಲ್ಕುಲೇಟರ್", "எடை கணிப்பான்"],
        "Enter dimensions for one piece, then choose a quantity and output unit.": ["Enter dimensions for one piece, then choose a quantity and output unit.", "एक टुकड़े के आयाम दर्ज करें, फिर मात्रा और आउटपुट इकाई चुनें।", "ಒಂದು ಭಾಗದ ಅಳತೆಗಳನ್ನು ನಮೂದಿಸಿ, ನಂತರ ಪ್ರಮಾಣ ಮತ್ತು ಫಲಿತಾಂಶದ ಘಟಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ.", "ஒரு துண்டின் அளவுகளை உள்ளிட்டு, பின்னர் எண்ணிக்கையையும் வெளியீட்டு அலகையும் தேர்ந்தெடுக்கவும்."],
        "choose a specific material": ["choose a specific material", "विशिष्ट सामग्री चुनें", "ನಿರ್ದಿಷ್ಟ ವಸ್ತುವನ್ನು ಆಯ್ಕೆಮಾಡಿ", "குறிப்பிட்ட பொருளைத் தேர்ந்தெடுக்கவும்"],
        "Changing the material keeps this object type and opens its calculator sheet.": ["Changing the material keeps this object type and opens its calculator sheet.", "सामग्री बदलने पर वस्तु का प्रकार वही रहेगा और उसका कैलकुलेटर खुलेगा।", "ವಸ್ತುವಿನ ಪ್ರಕಾರವನ್ನು ಉಳಿಸಿಕೊಂಡು ವಸ್ತುವನ್ನು ಬದಲಿಸಿದರೆ ಅದರ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ತೆರೆಯುತ್ತದೆ.", "பொருளை மாற்றினாலும் பொருளின் வடிவம் மாறாது; அதற்கான கணிப்பான் திறக்கும்."],
        "Quantity": ["Quantity", "मात्रा", "ಪ್ರಮಾಣ", "எண்ணிக்கை"],
        "Number of identical pieces.": ["Number of identical pieces.", "एक जैसे टुकड़ों की संख्या।", "ಒಂದೇ ರೀತಿಯ ಭಾಗಗಳ ಸಂಖ್ಯೆ.", "ஒரே மாதிரியான துண்டுகளின் எண்ணிக்கை."],
        "Price per kg": ["Price per kg", "प्रति किलोग्राम कीमत", "ಪ್ರತಿ ಕೆ.ಜಿ. ಬೆಲೆ", "ஒரு கிலோ விலை"],
        "optional": ["optional", "वैकल्पिक", "ಐಚ್ಛಿಕ", "விருப்பத் தேர்வு"],
        "Enter a price in your currency; no currency conversion is performed.": ["Enter a price in your currency; no currency conversion is performed.", "अपनी मुद्रा में कीमत दर्ज करें; मुद्रा रूपांतरण नहीं किया जाता।", "ನಿಮ್ಮ ಕರೆನ್ಸಿಯಲ್ಲಿ ಬೆಲೆಯನ್ನು ನಮೂದಿಸಿ; ಕರೆನ್ಸಿ ಪರಿವರ್ತನೆ ನಡೆಯುವುದಿಲ್ಲ.", "உங்கள் நாணயத்தில் விலையை உள்ளிடவும்; நாணய மாற்றம் செய்யப்படாது."],
        "Weight unit": ["Weight unit", "वजन इकाई", "ತೂಕದ ಘಟಕ", "எடை அலகு"],
        "Kilograms (kg)": ["Kilograms (kg)", "किलोग्राम (kg)", "ಕಿಲೋಗ್ರಾಂ (kg)", "கிலோகிராம் (kg)"],
        "Pounds (lb)": ["Pounds (lb)", "पाउंड (lb)", "ಪೌಂಡ್ (lb)", "பவுண்டு (lb)"],
        "Cost, if entered, is calculated from kilograms.": ["Cost, if entered, is calculated from kilograms.", "कीमत दर्ज करने पर लागत की गणना किलोग्राम के आधार पर होती है।", "ಬೆಲೆ ನೀಡಿದರೆ ವೆಚ್ಚವನ್ನು ಕಿಲೋಗ್ರಾಂ ಆಧರಿಸಿ ಲೆಕ್ಕಿಸಲಾಗುತ್ತದೆ.", "விலை உள்ளிடப்பட்டால், செலவு கிலோகிராம் அடிப்படையில் கணக்கிடப்படும்."],
        "Remember these inputs on this device": ["Remember these inputs on this device", "इस डिवाइस पर ये इनपुट याद रखें", "ಈ ಸಾಧನದಲ್ಲಿ ಈ ಇನ್‌ಪುಟ್‌ಗಳನ್ನು ನೆನಪಿಡಿ", "இந்தச் சாதனத்தில் இந்த உள்ளீடுகளைச் சேமிக்கவும்"],
        "Calculate weight": ["Calculate weight", "वजन की गणना करें", "ತೂಕ ಲೆಕ್ಕಿಸಿ", "எடையைக் கணக்கிடவும்"],
        "Share this calculation": ["Share this calculation", "यह गणना साझा करें", "ಈ ಲೆಕ್ಕಾಚಾರವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ", "இந்தக் கணக்கீட்டைப் பகிரவும்"],
        "Share link (includes the current inputs and optional price)": ["Share link (includes the current inputs and optional price)", "साझा लिंक (वर्तमान इनपुट और वैकल्पिक कीमत शामिल)", "ಹಂಚಿಕೆ ಲಿಂಕ್ (ಪ್ರಸ್ತುತ ಇನ್‌ಪುಟ್‌ಗಳು ಮತ್ತು ಐಚ್ಛಿಕ ಬೆಲೆ ಸೇರಿವೆ)", "பகிர்வு இணைப்பு (தற்போதைய உள்ளீடுகள் மற்றும் விருப்ப விலை அடங்கும்)"],
        "Copy link": ["Copy link", "लिंक कॉपी करें", "ಲಿಂಕ್ ನಕಲಿಸಿ", "இணைப்பை நகலெடுக்கவும்"],
        "Share via WhatsApp": ["Share via WhatsApp", "WhatsApp से साझा करें", "WhatsApp ಮೂಲಕ ಹಂಚಿಕೊಳ್ಳಿ", "WhatsApp வழியாகப் பகிரவும்"],
        "Estimated weight": ["Estimated weight", "अनुमानित वजन", "ಅಂದಾಜು ತೂಕ", "மதிப்பிடப்பட்ட எடை"],
        "Weight per piece": ["Weight per piece", "प्रति टुकड़ा वजन", "ಪ್ರತಿ ಭಾಗದ ತೂಕ", "ஒவ்வொரு துண்டின் எடை"],
        "Total weight": ["Total weight", "कुल वजन", "ಒಟ್ಟು ತೂಕ", "மொத்த எடை"],
        "Estimated total cost (entered currency)": ["Estimated total cost (entered currency)", "अनुमानित कुल लागत (दर्ज मुद्रा)", "ಅಂದಾಜು ಒಟ್ಟು ವೆಚ್ಚ (ನಮೂದಿಸಿದ ಕರೆನ್ಸಿ)", "மதிப்பிடப்பட்ட மொத்தச் செலவு (உள்ளிட்ட நாணயம்)"],
        "Formula:": ["Formula:", "सूत्र:", "ಸೂತ್ರ:", "சூத்திரம்:"],
        "Material and calculation notes": ["Material and calculation notes", "सामग्री और गणना संबंधी टिप्पणियाँ", "ವಸ್ತು ಮತ್ತು ಲೆಕ್ಕಾಚಾರದ ಟಿಪ್ಪಣಿಗಳು", "பொருள் மற்றும் கணக்கீட்டுக் குறிப்புகள்"],
        "Density sources:": ["Density sources:", "घनत्व के स्रोत:", "ಸಾಂದ್ರತೆಯ ಮೂಲಗಳು:", "அடர்த்தி ஆதாரங்கள்:"],
        "Results are theoretical estimates; actual weight can differ due to tolerances, alloy composition, radii, coatings, and manufacturing variation. This calculator is not an engineering verification.": ["Results are theoretical estimates; actual weight can differ due to tolerances, alloy composition, radii, coatings, and manufacturing variation. This calculator is not an engineering verification.", "परिणाम सैद्धांतिक अनुमान हैं; सहनशीलता, मिश्रधातु संरचना, त्रिज्या, कोटिंग और निर्माण भिन्नता से वास्तविक वजन बदल सकता है। यह कैलकुलेटर इंजीनियरिंग सत्यापन नहीं है।", "ಫಲಿತಾಂಶಗಳು ಸೈದ್ಧಾಂತಿಕ ಅಂದಾಜುಗಳು; ಸಹಿಷ್ಣುತೆ, ಮಿಶ್ರಲೋಹ ಸಂಯೋಜನೆ, ತ್ರಿಜ್ಯ, ಲೇಪನ ಮತ್ತು ತಯಾರಿಕಾ ವ್ಯತ್ಯಾಸದಿಂದ ನಿಜವಾದ ತೂಕ ಬದಲಾಗಬಹುದು. ಈ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಎಂಜಿನಿಯರಿಂಗ್ ದೃಢೀಕರಣವಲ್ಲ.", "முடிவுகள் கோட்பாட்டு மதிப்பீடுகள்; சகிப்புத்தன்மை, கலவை, ஆரம், பூச்சு மற்றும் உற்பத்தி மாறுபாட்டால் உண்மையான எடை மாறலாம். இந்தக் கணிப்பான் பொறியியல் சரிபார்ப்பு அல்ல."],
        "Steel and Metal Job Sheet": ["Steel and Metal Job Sheet", "स्टील और धातु कार्य-पत्रक", "ಉಕ್ಕು ಮತ್ತು ಲೋಹದ ಕೆಲಸದ ಹಾಳೆ", "எஃகு மற்றும் உலோக வேலைத் தாள்"],
        "Browser-local job tool": ["Browser-local job tool", "ब्राउज़र में स्थानीय कार्य उपकरण", "ಬ್ರೌಸರ್‌ನಲ್ಲಿನ ಸ್ಥಳೀಯ ಕೆಲಸದ ಸಾಧನ", "உலாவியில் உள்ளூர் வேலைக் கருவி"],
        "Add items to compare weights and prepare a printable or downloadable estimate.": ["Add items to compare weights and prepare a printable or downloadable estimate.", "वजन की तुलना करने और प्रिंट या डाउनलोड योग्य अनुमान तैयार करने के लिए आइटम जोड़ें।", "ತೂಕಗಳನ್ನು ಹೋಲಿಸಲು ಮತ್ತು ಮುದ್ರಿಸಬಹುದಾದ ಅಥವಾ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದಾದ ಅಂದಾಜು ತಯಾರಿಸಲು ಐಟಂಗಳನ್ನು ಸೇರಿಸಿ.", "எடைகளை ஒப்பிட்டு அச்சிட அல்லது பதிவிறக்கக்கூடிய மதிப்பீட்டைத் தயாரிக்க உருப்படிகளைச் சேர்க்கவும்."],
        "Multi-item job sheet": ["Multi-item job sheet", "कई आइटम का कार्य-पत्रक", "ಬಹು ಐಟಂ ಕೆಲಸದ ಹಾಳೆ", "பல உருப்படி வேலைத் தாள்"],
        "Add items to compare weights and download a Dhatu-branded quotation PDF.": ["Add items to compare weights and download a Dhatu-branded quotation PDF.", "वज़न की तुलना करने और Dhatu-ब्रांडेड कोटेशन PDF डाउनलोड करने के लिए आइटम जोड़ें।", "ತೂಕಗಳನ್ನು ಹೋಲಿಸಲು ಮತ್ತು Dhatu ಬ್ರ್ಯಾಂಡ್‌ನ ಉಲ್ಲೇಖ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಐಟಂಗಳನ್ನು ಸೇರಿಸಿ.", "எடைகளை ஒப்பிட்டு, Dhatu முத்திரையுள்ள விலைப்பத்திர PDF-ஐப் பதிவிறக்க உருப்படிகளைச் சேர்க்கவும்.", "ওজন তুলনা করতে এবং Dhatu-ব্র্যান্ডের কোটেশন PDF ডাউনলোড করতে আইটেম যোগ করুন।", "वजनाची तुलना करण्यासाठी आणि Dhatu-ब्रँडेड कोटेशन PDF डाउनलोड करण्यासाठी आयटम जोडा.", "વજનની તુલના કરવા અને Dhatu-બ્રાન્ડેડ અવતરણ PDF ડાઉનલોડ કરવા વસ્તુઓ ઉમેરો.", "బరువులను పోల్చడానికి మరియు Dhatu బ్రాండెడ్ కొటేషన్ PDF డౌన్‌లోడ్ చేయడానికి అంశాలను జోడించండి.", "وزن کا موازنہ کرنے اور Dhatu برانڈڈ کوٹیشن PDF ڈاؤن لوڈ کرنے کے لیے آئٹمز شامل کریں۔", "ਵਜ਼ਨ ਦੀ ਤੁਲਨਾ ਕਰਨ ਅਤੇ Dhatu-ਬ੍ਰਾਂਡ ਵਾਲੀ ਕੋਟੇਸ਼ਨ PDF ਡਾਊਨਲੋਡ ਕਰਨ ਲਈ ਆਈਟਮਾਂ ਜੋੜੋ."],
        "Add item": ["Add item", "आइटम जोड़ें", "ಐಟಂ ಸೇರಿಸಿ", "உருப்படியைச் சேர்க்கவும்"],
        "Clear saved job": ["Clear saved job", "सहेजा गया कार्य साफ़ करें", "ಉಳಿಸಿದ ಕೆಲಸವನ್ನು ತೆರವುಗೊಳಿಸಿ", "சேமித்த வேலையை அழிக்கவும்"],
        "Display weight as": ["Display weight as", "वजन इस इकाई में दिखाएँ", "ತೂಕವನ್ನು ಹೀಗೆ ತೋರಿಸಿ", "எடையை இவ்வாறு காட்டவும்"],
        "Job totals": ["Job totals", "कार्य का कुल", "ಕೆಲಸದ ಒಟ್ಟು", "வேலையின் மொத்தம்"],
        "Print job sheet": ["Print job sheet", "कार्य-पत्रक प्रिंट करें", "ಕೆಲಸದ ಹಾಳೆಯನ್ನು ಮುದ್ರಿಸಿ", "வேலைத் தாளை அச்சிடவும்"],
        "Download CSV": ["Download CSV", "CSV डाउनलोड करें", "CSV ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ", "CSV பதிவிறக்கவும்"],
        "Quotation sheet": ["Quotation sheet", "कोटेशन शीट", "ಉಲ್ಲೇಖ ಪತ್ರ", "விலைப்பத்திரம்", "দরপত্র", "कोटेशन पत्रक", "અવતરણ પત્રક", "కొటేషన్ షీట్", "کوٹیشن شیٹ", "ਹਵਾਲਾ ਸ਼ੀਟ"],
        "Material weight and optional pricing estimate": ["Material weight and optional pricing estimate", "सामग्री के वजन और वैकल्पिक कीमत का अनुमान", "ವಸ್ತುವಿನ ತೂಕ ಮತ್ತು ಐಚ್ಛಿಕ ಬೆಲೆಯ ಅಂದಾಜು", "பொருளின் எடை மற்றும் விருப்ப விலை மதிப்பீடு", "উপাদানের ওজন ও ঐচ্ছিক দামের হিসাব", "साहित्याचे वजन आणि ऐच्छिक किंमत अंदाज", "સામગ્રીના વજન અને વૈકલ્પિક કિંમતનો અંદાજ", "పదార్థం బరువు మరియు ఐచ్ఛిక ధర అంచనా", "مواد کے وزن اور اختیاری قیمت کا تخمینہ", "ਸਮੱਗਰੀ ਦੇ ਭਾਰ ਅਤੇ ਵਿਕਲਪਿਕ ਕੀਮਤ ਦਾ ਅੰਦਾਜ਼ਾ"],
        "Quotation items": ["Quotation items", "कोटेशन के आइटम", "ಉಲ್ಲೇಖದ ಐಟಂಗಳು", "விலைப்பத்திர உருப்படிகள்", "দরপত্রের আইটেম", "कोटेशनमधील वस्तू", "અવતરણની વસ્તુઓ", "కొటేషన్ అంశాలు", "کوٹیشن کے آئٹمز", "ਹਵਾਲੇ ਦੀਆਂ ਆਈਟਮਾਂ"],
        "Dimensions": ["Dimensions", "आयाम", "ಅಳತೆಗಳು", "அளவுகள்", "মাত্রা", "परिमाणे", "પરિમાણો", "కొలతలు", "ابعاد", "ਮਾਪ"],
        "Amount": ["Amount", "राशि", "ಮೊತ್ತ", "தொகை", "পরিমাণ", "रक्कम", "રકમ", "మొత్తం", "رقم", "ਰਕਮ"],
        "Actions": ["Actions", "कार्रवाई", "ಕ್ರಿಯೆಗಳು", "செயல்கள்", "কাজ", "क्रिया", "ક્રિયાઓ", "చర్యలు", "عمل", "ਕਾਰਵਾਈਆਂ"],
        "Download quotation PDF": ["Download quotation PDF", "कोटेशन PDF डाउनलोड करें", "ಉಲ್ಲೇಖ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ", "விலைப்பத்திர PDF-ஐப் பதிவிறக்கவும்", "দরপত্রের PDF ডাউনলোড করুন", "कोटेशन PDF डाउनलोड करा", "અવતરણ PDF ડાઉનલોડ કરો", "కొటేషన్ PDF డౌన్‌లోడ్ చేయండి", "کوٹیشن PDF ڈاؤن لوڈ کریں", "ਹਵਾਲਾ PDF ਡਾਊਨਲੋਡ ਕਰੋ"],
        "Quotation PDF download started.": ["Quotation PDF download started.", "कोटेशन PDF डाउनलोड शुरू हुआ।", "ಉಲ್ಲೇಖ PDF ಡೌನ್‌ಲೋಡ್ ಪ್ರಾರಂಭವಾಗಿದೆ.", "விலைப்பத்திர PDF பதிவிறக்கம் தொடங்கியது.", "দরপত্রের PDF ডাউনলোড শুরু হয়েছে।", "कोटेशन PDF डाउनलोड सुरू झाले.", "અવતરણ PDF ડાઉનલોડ શરૂ થયું.", "కొటేషన్ PDF డౌన్‌లోడ్ ప్రారంభమైంది.", "کوٹیشن PDF ڈاؤن لوڈ شروع ہو گیا۔", "ਹਵਾਲਾ PDF ਡਾਊਨਲੋਡ ਸ਼ੁਰੂ ਹੋ ਗਿਆ ਹੈ।"],
        "CSV download started.": ["CSV download started.", "CSV डाउनलोड शुरू हुआ।", "CSV ಡೌನ್‌ಲೋಡ್ ಪ್ರಾರಂಭವಾಗಿದೆ.", "CSV பதிவிறக்கம் தொடங்கியது.", "CSV ডাউনলোড শুরু হয়েছে।", "CSV डाउनलोड सुरू झाले.", "CSV ડાઉનલોડ શરૂ થયું.", "CSV డౌన్‌లోడ్ ప్రారంభమైంది.", "CSV ڈاؤن لوڈ شروع ہو گیا ہے۔", "CSV ਡਾਊਨਲੋਡ ਸ਼ੁਰੂ ਹੋ ਗਿਆ ਹੈ।"],
        "Choose Save to Files from the share menu to save the PDF.": ["Choose Save to Files from the share menu to save the PDF.", "PDF सहेजने के लिए शेयर मेनू में “Save to Files” चुनें।", "PDF ಉಳಿಸಲು ಹಂಚಿಕೆ ಮೆನುವಿನಲ್ಲಿ “Save to Files” ಆಯ್ಕೆಮಾಡಿ.", "PDF-ஐச் சேமிக்க பகிர்வு மெனுவில் “Save to Files” என்பதைத் தேர்ந்தெடுக்கவும்.", "PDF সংরক্ষণ করতে শেয়ার মেনুতে “Save to Files” বেছে নিন।", "PDF जतन करण्यासाठी शेअर मेनूमधून “Save to Files” निवडा.", "PDF સાચવવા શેર મેનૂમાંથી “Save to Files” પસંદ કરો.", "PDFను సేవ్ చేయడానికి షేర్ మెనూలో “Save to Files” ఎంచుకోండి.", "PDF محفوظ کرنے کے لیے شیئر مینو میں “Save to Files” منتخب کریں۔", "PDF ਸੰਭਾਲਣ ਲਈ ਸਾਂਝਾ ਮੀਨੂ ਵਿੱਚ “Save to Files” ਚੁਣੋ।"],
        "Quotation PDF shared or saved.": ["Quotation PDF shared or saved.", "कोटेशन PDF साझा या सहेजा गया।", "ಉಲ್ಲೇಖ PDF ಹಂಚಲಾಗಿದೆ ಅಥವಾ ಉಳಿಸಲಾಗಿದೆ.", "விலைப்பத்திர PDF பகிரப்பட்டது அல்லது சேமிக்கப்பட்டது.", "দরপত্রের PDF শেয়ার বা সংরক্ষণ করা হয়েছে।", "कोटेशन PDF शेअर किंवा जतन केले आहे.", "અવતરણ PDF શેર અથવા સાચવવામાં આવી છે.", "కొటేషన్ PDF షేర్ చేయబడింది లేదా సేవ్ చేయబడింది.", "کوٹیشن PDF شیئر یا محفوظ ہو گئی ہے۔", "ਹਵਾਲਾ PDF ਸਾਂਝਾ ਜਾਂ ਸੰਭਾਲਿਆ ਗਿਆ ਹੈ।"],
        "Could not download quotation PDF. Please try again.": ["Could not download quotation PDF. Please try again.", "कोटेशन PDF डाउनलोड नहीं हो सका। कृपया फिर से प्रयास करें।", "ಉಲ್ಲೇಖ PDF ಡೌನ್‌ಲೋಡ್ ಆಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", "விலைப்பத்திர PDF-ஐப் பதிவிறக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.", "কোটেশন PDF ডাউনলোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।", "कोटेशन PDF डाउनलोड झाले नाही. कृपया पुन्हा प्रयत्न करा.", "અવતરણ PDF ડાઉનલોડ ન થયું. કૃપા કરીને ફરી પ્રયાસ કરો.", "కొటేషన్ PDF డౌన్‌లోడ్ కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.", "کوٹیشن PDF ڈاؤن لوڈ نہیں ہو سکی۔ براہِ کرم دوبارہ کوشش کریں۔", "ਕੋਟੇਸ਼ਨ PDF ਡਾਊਨਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ."],
        "PDF sharing was cancelled.": ["PDF sharing was cancelled.", "PDF साझा करना रद्द कर दिया गया।", "PDF ಹಂಚಿಕೆಯನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ.", "PDF பகிர்வு ரத்து செய்யப்பட்டது.", "PDF শেয়ার করা বাতিল করা হয়েছে।", "PDF शेअर करणे रद्द केले.", "PDF શેર કરવાનું રદ કરવામાં આવ્યું.", "PDF షేరింగ్ రద్దు చేయబడింది.", "PDF شیئرنگ منسوخ کر دی گئی۔", "PDF ਸਾਂਝਾ ਕਰਨਾ ਰੱਦ ਕੀਤਾ ਗਿਆ।"],
        "PDF opened in a new tab; use Share to save it.": ["PDF opened in a new tab; use Share to save it.", "PDF नए टैब में खुला है; इसे सहेजने के लिए Share का उपयोग करें।", "PDF ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆದಿದೆ; ಉಳಿಸಲು Share ಬಳಸಿ.", "PDF புதிய தாவலில் திறக்கப்பட்டது; சேமிக்க Share-ஐப் பயன்படுத்தவும்.", "PDF নতুন ট্যাবে খোলা হয়েছে; সংরক্ষণ করতে Share ব্যবহার করুন।", "PDF नवीन टॅबमध्ये उघडले आहे; जतन करण्यासाठी Share वापरा.", "PDF નવા ટૅબમાં ખોલાઈ છે; સાચવવા Share વાપરો.", "PDF కొత్త ట్యాబ్‌లో తెరవబడింది; సేవ్ చేయడానికి Share ఉపయోగించండి.", "PDF نئے ٹیب میں کھل گئی ہے؛ محفوظ کرنے کے لیے Share استعمال کریں۔", "PDF ਨਵੀਂ ਟੈਬ ਵਿੱਚ ਖੁੱਲ੍ਹ ਗਈ ਹੈ; ਸੰਭਾਲਣ ਲਈ Share ਵਰਤੋ।"],
        "Could not download quotation PDF. Try Print job sheet and choose Save as PDF.": ["Could not download quotation PDF. Try Print job sheet and choose Save as PDF.", "कोटेशन PDF डाउनलोड नहीं हो सका। कार्य-पत्रक प्रिंट करें और PDF के रूप में सहेजें चुनें।", "ಉಲ್ಲೇಖ PDF ಡೌನ್‌ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಕೆಲಸದ ಹಾಳೆ ಮುದ್ರಿಸಿ ಮತ್ತು PDF ಆಗಿ ಉಳಿಸಿ ಆಯ್ಕೆಮಾಡಿ.", "விலைப்பத்திர PDF-ஐப் பதிவிறக்க முடியவில்லை. வேலைத் தாளை அச்சிட்டு PDF ஆகச் சேமிக்கவும்.", "দরপত্রের PDF ডাউনলোড করা যায়নি। কাজের শিট প্রিন্ট করে PDF হিসেবে সংরক্ষণ করুন।", "कोटेशन PDF डाउनलोड झाले नाही. कामाचे पत्रक प्रिंट करून PDF म्हणून जतन करा.", "અવતરણ PDF ડાઉનલોડ ન થયું. કાર્યપત્રક પ્રિન્ટ કરીને PDF તરીકે સાચવો.", "కొటేషన్ PDF డౌన్‌లోడ్ కాలేదు. పని షీట్‌ను ప్రింట్ చేసి PDFగా సేవ్ చేయండి.", "کوٹیشن PDF ڈاؤن لوڈ نہیں ہو سکی۔ جاب شیٹ پرنٹ کریں اور PDF کے طور پر محفوظ کریں۔", "ਹਵਾਲਾ PDF ਡਾਊਨਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਜੌਬ ਸ਼ੀਟ ਪ੍ਰਿੰਟ ਕਰਕੇ PDF ਵਜੋਂ ਸੰਭਾਲੋ।"],
        "Enter prices in the same currency. Items without a price are excluded from the cost total.": ["Enter prices in the same currency. Items without a price are excluded from the cost total.", "सभी कीमतें एक ही मुद्रा में दर्ज करें। बिना कीमत वाले आइटम कुल लागत में शामिल नहीं होंगे।", "ಎಲ್ಲಾ ಬೆಲೆಗಳನ್ನು ಒಂದೇ ಕರೆನ್ಸಿಯಲ್ಲಿ ನಮೂದಿಸಿ. ಬೆಲೆ ಇಲ್ಲದ ಐಟಂಗಳು ಒಟ್ಟು ವೆಚ್ಚಕ್ಕೆ ಸೇರುವುದಿಲ್ಲ.", "விலைகளை ஒரே நாணயத்தில் உள்ளிடவும். விலை இல்லாதவை மொத்தச் செலவில் சேர்க்கப்படாது."],
        "Items are saved only in this browser.": ["Items are saved only in this browser.", "आइटम केवल इसी ब्राउज़र में सहेजे जाते हैं।", "ಐಟಂಗಳನ್ನು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಉಳಿಸಲಾಗುತ್ತದೆ.", "உருப்படிகள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படும்."],
        "The job sheet is stored in this browser only. Download the quotation PDF when ready.": ["The job sheet is stored in this browser only. Download the quotation PDF when ready.", "जॉब शीट केवल इसी ब्राउज़र में संग्रहीत है। तैयार होने पर कोटेशन PDF डाउनलोड करें।", "ಕೆಲಸದ ಹಾಳೆ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಸಂಗ್ರಹವಾಗುತ್ತದೆ. ಸಿದ್ಧವಾದಾಗ ಉಲ್ಲೇಖ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.", "வேலைத் தாள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படும். தயாரானதும் விலைப்பத்திர PDF-ஐப் பதிவிறக்கவும்.", "জব শিটটি শুধু এই ব্রাউজারেই সংরক্ষিত থাকে। প্রস্তুত হলে কোটেশন PDF ডাউনলোড করুন।", "जॉब शीट फक्त याच ब्राउझरमध्ये साठवली जाते. तयार झाल्यावर कोटेशन PDF डाउनलोड करा.", "જોબ શીટ ફક્ત આ બ્રાઉઝરમાં જ સંગ્રહિત થાય છે. તૈયાર થાય ત્યારે અવતરણ PDF ડાઉનલોડ કરો.", "జాబ్ షీట్ ఈ బ్రౌజర్‌లో మాత్రమే నిల్వ చేయబడుతుంది. సిద్ధమైనప్పుడు కొటేషన్ PDF డౌన్‌లోడ్ చేయండి.", "جاب شیٹ صرف اسی براؤزر میں محفوظ ہوتی ہے۔ تیار ہونے پر کوٹیشن PDF ڈاؤن لوڈ کریں۔", "ਜੌਬ ਸ਼ੀਟ ਸਿਰਫ਼ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਸੰਭਾਲੀ ਜਾਂਦੀ ਹੈ। ਤਿਆਰ ਹੋਣ 'ਤੇ ਕੋਟੇਸ਼ਨ PDF ਡਾਊਨਲੋਡ ਕਰੋ."],
        "The job sheet is stored in this browser only. Printing and CSV download happen only when you choose those actions.": ["The job sheet is stored in this browser only. Printing and CSV download happen only when you choose those actions.", "कार्य-पत्रक केवल इसी ब्राउज़र में संग्रहीत है। प्रिंट और CSV डाउनलोड केवल आपके चुनने पर होते हैं।", "ಕೆಲಸದ ಹಾಳೆ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಸಂಗ್ರಹವಾಗುತ್ತದೆ. ನೀವು ಆಯ್ಕೆ ಮಾಡಿದಾಗ ಮಾತ್ರ ಮುದ್ರಣ ಮತ್ತು CSV ಡೌನ್‌ಲೋಡ್ ನಡೆಯುತ್ತದೆ.", "வேலைத் தாள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படும். நீங்கள் தேர்ந்தெடுத்தால் மட்டுமே அச்சிடலும் CSV பதிவிறக்கமும் நடக்கும்."],
        "Open the standalone job sheet": ["Open the standalone job sheet", "अलग कार्य-पत्रक खोलें", "ಪ್ರತ್ಯೇಕ ಕೆಲಸದ ಹಾಳೆ ತೆರೆಯಿರಿ", "தனிப்பட்ட வேலைத் தாளைத் திறக்கவும்"],
        "Shape": ["Shape", "आकार", "ಆಕಾರ", "வடிவம்"],
        "Material": ["Material", "सामग्री", "ವಸ್ತು", "பொருள்"],
        "Remove item": ["Remove item", "आइटम हटाएँ", "ಐಟಂ ತೆಗೆದುಹಾಕಿ", "உருப்படியை அகற்றவும்"],
        "Price per kg (optional)": ["Price per kg (optional)", "प्रति किलोग्राम कीमत (वैकल्पिक)", "ಪ್ರತಿ ಕೆ.ಜಿ. ಬೆಲೆ (ಐಚ್ಛಿಕ)", "ஒரு கிலோ விலை (விருப்பம்)"],
        "Per piece: {piece} {unit} · Row total: {total} {unit}": ["Per piece: {piece} {unit} · Row total: {total} {unit}", "प्रति टुकड़ा: {piece} {unit} · पंक्ति कुल: {total} {unit}", "ಪ್ರತಿ ಭಾಗ: {piece} {unit} · ಸಾಲಿನ ಒಟ್ಟು: {total} {unit}", "ஒவ்வொரு துண்டும்: {piece} {unit} · வரி மொத்தம்: {total} {unit}"],
        "Per piece: {piece} {unit} · Row total: {total} {unit} · Cost: {cost}": ["Per piece: {piece} {unit} · Row total: {total} {unit} · Cost: {cost}", "प्रति टुकड़ा: {piece} {unit} · पंक्ति कुल: {total} {unit} · लागत: {cost}", "ಪ್ರತಿ ಭಾಗ: {piece} {unit} · ಸಾಲಿನ ಒಟ್ಟು: {total} {unit} · ವೆಚ್ಚ: {cost}", "ஒவ்வொரு துண்டும்: {piece} {unit} · வரி மொத்தம்: {total} {unit} · செலவு: {cost}"],
        " · Cost: {cost}": [" · Cost: {cost}", " · लागत: {cost}", " · ವೆಚ್ಚ: {cost}", " · செலவு: {cost}"],
        "Weight unavailable": ["Weight unavailable", "वजन उपलब्ध नहीं", "ತೂಕ ಲಭ್ಯವಿಲ್ಲ", "எடை கிடைக்கவில்லை"],
        "Check this item's values.": ["Check this item's values.", "इस आइटम के मान जाँचें।", "ಈ ಐಟಂನ ಮೌಲ್ಯಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.", "இந்த உருப்படியின் மதிப்புகளைச் சரிபார்க்கவும்."],
        "Fix {count} invalid item(s); totals include valid items only.": ["Fix {count} invalid item(s); totals include valid items only.", "{count} अमान्य आइटम ठीक करें; कुल में केवल मान्य आइटम शामिल हैं।", "{count} ಅಮಾನ್ಯ ಐಟಂಗಳನ್ನು ಸರಿಪಡಿಸಿ; ಒಟ್ಟು ಮೊತ್ತದಲ್ಲಿ ಮಾನ್ಯ ಐಟಂಗಳು ಮಾತ್ರ ಸೇರಿವೆ.", "{count} தவறான உருப்படிகளைச் சரிசெய்யவும்; மொத்தத்தில் சரியானவை மட்டுமே சேரும்."],
        "Items saved in this browser only.": ["Items saved in this browser only.", "आइटम केवल इसी ब्राउज़र में सहेजे गए हैं।", "ಐಟಂಗಳನ್ನು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಉಳಿಸಲಾಗಿದೆ.", "உருப்படிகள் இந்த உலாவியில் மட்டுமே சேமிக்கப்பட்டுள்ளன."],
        "Browser storage is unavailable; this sheet will not be saved.": ["Browser storage is unavailable; this sheet will not be saved.", "ब्राउज़र संग्रहण उपलब्ध नहीं है; यह पत्रक सहेजा नहीं जाएगा।", "ಬ್ರೌಸರ್ ಸಂಗ್ರಹಣೆ ಲಭ್ಯವಿಲ್ಲ; ಈ ಹಾಳೆಯನ್ನು ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.", "உலாவி சேமிப்பிடம் இல்லை; இந்தத் தாள் சேமிக்கப்படாது."],
        "A job sheet can contain at most 30 items.": ["A job sheet can contain at most 30 items.", "कार्य-पत्रक में अधिकतम 30 आइटम हो सकते हैं।", "ಕೆಲಸದ ಹಾಳೆಯಲ್ಲಿ ಗರಿಷ್ಠ 30 ಐಟಂಗಳನ್ನು ಸೇರಿಸಬಹುದು.", "ஒரு வேலைத் தாளில் அதிகபட்சம் 30 உருப்படிகள் இருக்கலாம்."],
        "Embed builder": ["Embed builder", "एम्बेड निर्माता", "ಎಂಬೆಡ್ ರಚನೆ", "உட்பொதிப்பு உருவாக்கி"],
        "Embed a Weight Calculator": ["Embed a Weight Calculator", "वजन कैलकुलेटर एम्बेड करें", "ತೂಕದ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಎಂಬೆಡ್ ಮಾಡಿ", "எடை கணிப்பானை உட்பொதிக்கவும்"],
        "Choose a shape and material, preview the iframe, and copy its HTML code.": ["Choose a shape and material, preview the iframe, and copy its HTML code.", "आकार और सामग्री चुनें, iframe का पूर्वावलोकन करें और उसका HTML कोड कॉपी करें।", "ಆಕಾರ ಮತ್ತು ವಸ್ತುವನ್ನು ಆಯ್ಕೆಮಾಡಿ, iframe ಪೂರ್ವವೀಕ್ಷಿಸಿ ಮತ್ತು ಅದರ HTML ಕೋಡ್ ನಕಲಿಸಿ.", "வடிவம் மற்றும் பொருளைத் தேர்ந்தெடுத்து, iframe-ஐ முன்னோட்டமிட்டு அதன் HTML குறியீட்டை நகலெடுக்கவும்."],
        "Calculator embed code builder": ["Calculator embed code builder", "कैलकुलेटर एम्बेड कोड निर्माता", "ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಎಂಬೆಡ್ ಕೋಡ್ ರಚನೆ", "கணிப்பான் உட்பொதிப்பு குறியீடு உருவாக்கி"],
        "Open the full calculator page": ["Open the full calculator page", "पूरा कैलकुलेटर पृष्ठ खोलें", "ಪೂರ್ಣ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಪುಟ ತೆರೆಯಿರಿ", "முழு கணிப்பான் பக்கத்தைத் திறக்கவும்"],
        "Live preview": ["Live preview", "लाइव पूर्वावलोकन", "ನೇರ ಪೂರ್ವವೀಕ್ಷಣೆ", "நேரடி முன்னோட்டம்"],
        "Embedded steel weight calculator preview": ["Embedded steel weight calculator preview", "एम्बेड किए गए स्टील वजन कैलकुलेटर का पूर्वावलोकन", "ಎಂಬೆಡ್ ಮಾಡಿದ ಉಕ್ಕಿನ ತೂಕದ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಪೂರ್ವವೀಕ್ಷಣೆ", "உட்பொதிக்கப்பட்ட எஃகு எடை கணிப்பான் முன்னோட்டம்"],
        "Embed code": ["Embed code", "एम्बेड कोड", "ಎಂಬೆಡ್ ಕೋಡ್", "உட்பொதிப்பு குறியீடு"],
        "Copy embed code": ["Copy embed code", "एम्बेड कोड कॉपी करें", "ಎಂಬೆಡ್ ಕೋಡ್ ನಕಲಿಸಿ", "உட்பொதிப்பு குறியீட்டை நகலெடுக்கவும்"],
        "The iframe includes a visible link back to its full calculator. The embed page is marked noindex.": ["The iframe includes a visible link back to its full calculator. The embed page is marked noindex.", "iframe में पूरे कैलकुलेटर का स्पष्ट लिंक है। एम्बेड पृष्ठ noindex के रूप में चिह्नित है।", "iframe‌ನಲ್ಲಿ ಪೂರ್ಣ ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗೆ ಗೋಚರಿಸುವ ಲಿಂಕ್ ಇದೆ. ಎಂಬೆಡ್ ಪುಟ noindex ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ.", "iframe-இல் முழு கணிப்பானுக்கான இணைப்பு உள்ளது. உட்பொதிப்பு பக்கம் noindex எனக் குறிக்கப்பட்டுள்ளது."],
        "Open the standalone embed builder": ["Open the standalone embed builder", "अलग एम्बेड निर्माता खोलें", "ಪ್ರತ್ಯೇಕ ಎಂಬೆಡ್ ರಚನೆಯನ್ನು ತೆರೆಯಿರಿ", "தனிப்பட்ட உட்பொதிப்பு உருவாக்கியைத் திறக்கவும்"],
        "Material reference": ["Material reference", "सामग्री संदर्भ", "ವಸ್ತುವಿನ ಉಲ್ಲೇಖ", "பொருள் குறிப்பு"],
        "Material Data": ["Material Data", "सामग्री डेटा", "ವಸ್ತುಗಳ ಮಾಹಿತಿ", "பொருள் தரவு"],
        "Density and notes": ["Density and notes", "घनत्व और टिप्पणियाँ", "ಸಾಂದ್ರತೆ ಮತ್ತು ಟಿಪ್ಪಣಿಗಳು", "அடர்த்தி மற்றும் குறிப்புகள்"],
        "Starting density:": ["Starting density:", "प्रारंभिक घनत्व:", "ಆರಂಭಿಕ ಸಾಂದ್ರತೆ:", "தொடக்க அடர்த்தி:"],
        "Sources": ["Sources", "स्रोत", "ಮೂಲಗಳು", "ஆதாரங்கள்"],
        "Formula reference": ["Formula reference", "सूत्र संदर्भ", "ಸೂತ್ರದ ಉಲ್ಲೇಖ", "சூத்திரக் குறிப்பு"],
        "Formula": ["Formula", "सूत्र", "ಸೂತ್ರ", "சூத்திரம்"],
        "Dimensions are entered in millimetres and length in metres. Weight in kilograms = cross-sectional area in mm² × length in m × density in kg/m³ ÷ 1,000,000.": ["Dimensions are entered in millimetres and length in metres. Weight in kilograms = cross-sectional area in mm² × length in m × density in kg/m³ ÷ 1,000,000.", "आयाम मिलीमीटर और लंबाई मीटर में दर्ज की जाती है। किलोग्राम में वजन = अनुप्रस्थ क्षेत्रफल mm² × लंबाई m × घनत्व kg/m³ ÷ 1,000,000।", "ಅಳತೆಗಳನ್ನು ಮಿಲಿಮೀಟರ್‌ಗಳಲ್ಲಿ ಮತ್ತು ಉದ್ದವನ್ನು ಮೀಟರ್‌ಗಳಲ್ಲಿ ನಮೂದಿಸಲಾಗುತ್ತದೆ. ಕಿಲೋಗ್ರಾಂ ತೂಕ = ಅಡ್ಡಕತ್ತರಿಸಿದ ವಿಸ್ತೀರ್ಣ mm² × ಉದ್ದ m × ಸಾಂದ್ರತೆ kg/m³ ÷ 1,000,000.", "அளவுகள் மில்லிமீட்டரிலும் நீளம் மீட்டரிலும் உள்ளிடப்படும். கிலோகிராமில் எடை = குறுக்குவெட்டு பரப்பளவு mm² × நீளம் m × அடர்த்தி kg/m³ ÷ 1,000,000."],
        "Results are theoretical and should be checked against the relevant product standard; this reference is not an engineering verification.": ["Results are theoretical and should be checked against the relevant product standard; this reference is not an engineering verification.", "परिणाम सैद्धांतिक हैं और संबंधित उत्पाद मानक से जाँचे जाने चाहिए; यह संदर्भ इंजीनियरिंग सत्यापन नहीं है।", "ಫಲಿತಾಂಶಗಳು ಸೈದ್ಧಾಂತಿಕವಾಗಿದ್ದು ಸಂಬಂಧಿತ ಉತ್ಪನ್ನ ಮಾನದಂಡದೊಂದಿಗೆ ಪರಿಶೀಲಿಸಬೇಕು; ಈ ಉಲ್ಲೇಖ ಎಂಜಿನಿಯರಿಂಗ್ ದೃಢೀಕರಣವಲ್ಲ.", "முடிவுகள் கோட்பாட்டானவை; தொடர்புடைய தயாரிப்பு தரநிலையுடன் சரிபார்க்கப்பட வேண்டும். இந்தக் குறிப்பு பொறியியல் சரிபார்ப்பு அல்ல."],
        "Use this formula": ["Use this formula", "इस सूत्र का उपयोग करें", "ಈ ಸೂತ್ರವನ್ನು ಬಳಸಿ", "இந்தச் சூத்திரத்தைப் பயன்படுத்தவும்"],
        "Verified material grade": ["Verified material grade", "सत्यापित सामग्री ग्रेड", "ಪರಿಶೀಲಿಸಿದ ವಸ್ತು ಗ್ರೇಡ್", "சரிபார்க்கப்பட்ட பொருள் தரம்"],
        "Composition": ["Composition", "संरचना", "ಸಂಯೋಜನೆ", "கலவை"],
        "Mechanical properties": ["Mechanical properties", "यांत्रिक गुण", "ಯಾಂತ್ರಿಕ ಗುಣಲಕ್ಷಣಗಳು", "இயந்திரப் பண்புகள்"],
        "Typical uses": ["Typical uses", "सामान्य उपयोग", "ಸಾಮಾನ್ಯ ಬಳಕೆಗಳು", "வழக்கமான பயன்பாடுகள்"],
        "Equivalents": ["Equivalents", "समतुल्य", "ಸಮಾನ ಹೆಸರುಗಳು", "இணையானவை"],
        "Density": ["Density", "घनत्व", "ಸಾಂದ್ರತೆ", "அடர்த்தி"],
        "Physical properties": ["Physical properties", "भौतिक गुण", "ಭೌತಿಕ ಗುಣಲಕ್ಷಣಗಳು", "இயற்பியல் பண்புகள்"],
        "Property": ["Property", "गुण", "ಗುಣಲಕ್ಷಣ", "பண்பு"],
        "Typical value / note": ["Typical value / note", "सामान्य मान / टिप्पणी", "ಸಾಮಾನ್ಯ ಮೌಲ್ಯ / ಟಿಪ್ಪಣಿ", "வழக்கமான மதிப்பு / குறிப்பு"],
        "Element": ["Element", "तत्व", "ಧಾತು", "தனிமம்"],
        "Typical composition / note": ["Typical composition / note", "सामान्य संरचना / टिप्पणी", "ಸಾಮಾನ್ಯ ಸಂಯೋಜನೆ / ಟಿಪ್ಪಣಿ", "வழக்கமான கலவை / குறிப்பு"],
        "Other properties and applications": ["Other properties and applications", "अन्य गुण और उपयोग", "ಇತರ ಗುಣಲಕ್ಷಣಗಳು ಮತ್ತು ಬಳಕೆಗಳು", "பிற பண்புகள் மற்றும் பயன்பாடுகள்"],
        "Magnetic properties": ["Magnetic properties", "चुंबकीय गुण", "ಕಾಂತೀಯ ಗುಣಲಕ್ಷಣಗಳು", "காந்தப் பண்புகள்"],
        "Electrical properties": ["Electrical properties", "विद्युत गुण", "ವಿದ್ಯುತ್ ಗುಣಲಕ್ಷಣಗಳು", "மின்சாரப் பண்புகள்"],
        "Known applications": ["Known applications", "ज्ञात उपयोग", "ತಿಳಿದಿರುವ ಬಳಕೆಗಳು", "அறியப்பட்ட பயன்பாடுகள்"],
        "Use this material in a weight calculator": ["Use this material in a weight calculator", "वजन कैलकुलेटर में इस सामग्री का उपयोग करें", "ತೂಕದ ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ನಲ್ಲಿ ಈ ವಸ್ತುವನ್ನು ಬಳಸಿ", "எடை கணிப்பானில் இந்தப் பொருளைப் பயன்படுத்தவும்"],
        "Choose another alloy": ["Choose another alloy", "दूसरी मिश्रधातु चुनें", "ಬೇರೆ ಮಿಶ್ರಲೋಹವನ್ನು ಆಯ್ಕೆಮಾಡಿ", "வேறு உலோகக் கலவையைத் தேர்ந்தெடுக்கவும்"],
        "Select an alloy or material": ["Select an alloy or material", "मिश्रधातु या सामग्री चुनें", "ಮಿಶ್ರಲೋಹ ಅಥವಾ ವಸ್ತುವನ್ನು ಆಯ್ಕೆಮಾಡಿ", "உலோகக் கலவை அல்லது பொருளைத் தேர்ந்தெடுக்கவும்"],
        "Indian and international designations": ["Indian and international designations", "भारतीय और अंतरराष्ट्रीय नामकरण", "ಭಾರತೀಯ ಮತ್ತು ಅಂತರರಾಷ್ಟ್ರೀಯ ಹೆಸರುಗಳು", "இந்திய மற்றும் சர்வதேசப் பெயர்கள்"],
        "Indian designation / standard": ["Indian designation / standard", "भारतीय नामकरण / मानक", "ಭಾರತೀಯ ಹೆಸರು / ಮಾನದಂಡ", "இந்தியப் பெயர் / தரநிலை"],
        "International equivalents and synonyms": ["International equivalents and synonyms", "अंतरराष्ट्रीय समतुल्य और पर्याय", "ಅಂತರರಾಷ್ಟ್ರೀಯ ಸಮಾನ ಹೆಸರುಗಳು ಮತ್ತು ಪರ್ಯಾಯಗಳು", "சர்வதேச இணைப் பெயர்கள் மற்றும் மாற்றுப் பெயர்கள்"],
        "General composition": ["General composition", "सामान्य संरचना", "ಸಾಮಾನ್ಯ ಸಂಯೋಜನೆ", "பொதுவான கலவை"],
        "Density reference": ["Density reference", "घनत्व संदर्भ", "ಸಾಂದ್ರತೆಯ ಉಲ್ಲೇಖ", "அடர்த்திக் குறிப்பு"],
        "A sourced starting value used for theoretical weight estimates.": ["A sourced starting value used for theoretical weight estimates.", "सैद्धांतिक वजन अनुमान के लिए स्रोत-आधारित प्रारंभिक मान।", "ಸೈದ್ಧಾಂತಿಕ ತೂಕದ ಅಂದಾಜಿಗೆ ಮೂಲಾಧಾರಿತ ಆರಂಭಿಕ ಮೌಲ್ಯ.", "கோட்பாட்டு எடை மதிப்பீட்டிற்கான ஆதாரமுள்ள தொடக்க மதிப்பு."],
        "Reference value": ["Reference value", "संदर्भ मान", "ಉಲ್ಲೇಖ ಮೌಲ್ಯ", "குறிப்பு மதிப்பு"],
        "Open density index": ["Open density index", "घनत्व सूची खोलें", "ಸಾಂದ್ರತೆ ಸೂಚಿ ತೆರೆಯಿರಿ", "அடர்த்தி பட்டியலைத் திறக்கவும்"],
        "Browse material data": ["Browse material data", "सामग्री डेटा देखें", "ವಸ್ತುಗಳ ಮಾಹಿತಿಯನ್ನು ವೀಕ್ಷಿಸಿ", "பொருள் தரவைப் பாருங்கள்"],
        "Open formula index": ["Open formula index", "सूत्र सूची खोलें", "ಸೂತ್ರ ಸೂಚಿ ತೆರೆಯಿರಿ", "சூத்திரப் பட்டியலைத் திறக்கவும்"],
        "Shape equations, assumptions, and supporting references.": ["Shape equations, assumptions, and supporting references.", "आकार के समीकरण, मान्यताएँ और सहायक संदर्भ।", "ಆಕಾರದ ಸಮೀಕರಣಗಳು, ಊಹೆಗಳು ಮತ್ತು ಬೆಂಬಲ ಉಲ್ಲೇಖಗಳು.", "வடிவச் சமன்பாடுகள், முன்கணிப்புகள் மற்றும் துணை குறிப்புகள்."],
        "Traceable alloy references": ["Traceable alloy references", "अनुसरण योग्य मिश्रधातु संदर्भ", "ಪತ್ತೆಹಚ್ಚಬಹುದಾದ ಮಿಶ್ರಲೋಹದ ಉಲ್ಲೇಖಗಳು", "தடமறியக்கூடிய உலோகக் கலவை குறிப்புகள்"],
        "Browse the citations used for Indian and international alloy designations and equivalency notes. Some also support composition or property summaries; confirm each source’s scope, standard edition, and product condition before relying on any values.": ["Browse the citations used for Indian and international alloy designations and equivalency notes. Some also support composition or property summaries; confirm each source’s scope, standard edition, and product condition before relying on any values.", "भारतीय और अंतरराष्ट्रीय मिश्रधातु नामों तथा समतुल्यता टिप्पणियों के उद्धरण देखें। कुछ स्रोत संरचना या गुणों का भी समर्थन करते हैं; मानों पर भरोसा करने से पहले स्रोत का दायरा, मानक संस्करण और उत्पाद स्थिति जाँचें।", "ಭಾರತೀಯ ಮತ್ತು ಅಂತರರಾಷ್ಟ್ರೀಯ ಮಿಶ್ರಲೋಹದ ಹೆಸರುಗಳು ಹಾಗೂ ಸಮಾನತೆ ಟಿಪ್ಪಣಿಗಳಿಗೆ ಬಳಸಿದ ಉಲ್ಲೇಖಗಳನ್ನು ವೀಕ್ಷಿಸಿ. ಕೆಲವು ಮೂಲಗಳು ಸಂಯೋಜನೆ ಅಥವಾ ಗುಣಲಕ್ಷಣಗಳನ್ನೂ ಬೆಂಬಲಿಸುತ್ತವೆ; ಮೌಲ್ಯಗಳನ್ನು ಬಳಸುವ ಮೊದಲು ಮೂಲದ ವ್ಯಾಪ್ತಿ, ಮಾನದಂಡದ ಆವೃತ್ತಿ ಮತ್ತು ಉತ್ಪನ್ನದ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.", "இந்திய மற்றும் சர்வதேச உலோகக் கலவைப் பெயர்கள், இணைத் தகவல்களுக்கான மேற்கோள்களைப் பாருங்கள். சில ஆதாரங்கள் கலவை அல்லது பண்புகளையும் ஆதரிக்கும்; மதிப்புகளைப் பயன்படுத்தும் முன் ஆதாரத்தின் வரம்பு, தரநிலைப் பதிப்பு, தயாரிப்பு நிலை ஆகியவற்றைச் சரிபார்க்கவும்."],
        "Browse all {count} alloy references": ["Browse all {count} alloy references", "सभी {count} मिश्रधातु संदर्भ देखें", "ಎಲ್ಲಾ {count} ಮಿಶ್ರಲೋಹ ಉಲ್ಲೇಖಗಳನ್ನು ವೀಕ್ಷಿಸಿ", "அனைத்து {count} உலோகக் கலவை குறிப்புகளையும் பாருங்கள்"],
        "Density varies with alloy composition, grade, and product condition; use the relevant material standard for engineering work.": ["Density varies with alloy composition, grade, and product condition; use the relevant material standard for engineering work.", "घनत्व मिश्रधातु संरचना, ग्रेड और उत्पाद स्थिति के अनुसार बदलता है; इंजीनियरिंग कार्य के लिए संबंधित सामग्री मानक का उपयोग करें।", "ಸಾಂದ್ರತೆಯು ಮಿಶ್ರಲೋಹದ ಸಂಯೋಜನೆ, ಗ್ರೇಡ್ ಮತ್ತು ಉತ್ಪನ್ನದ ಸ್ಥಿತಿಗೆ ಅನುಗುಣವಾಗಿ ಬದಲಾಗುತ್ತದೆ; ಎಂಜಿನಿಯರಿಂಗ್ ಕೆಲಸಕ್ಕೆ ಸಂಬಂಧಿತ ವಸ್ತು ಮಾನದಂಡ ಬಳಸಿ.", "அடர்த்தி கலவை, தரம், தயாரிப்பு நிலையைப் பொறுத்து மாறும்; பொறியியல் பணிக்கு தொடர்புடைய பொருள் தரநிலையைப் பயன்படுத்தவும்."],
        "Density depends on composition and temperature. Verify the applicable standard and consult a qualified engineer for lifting or structural use.": ["Density depends on composition and temperature. Verify the applicable standard and consult a qualified engineer for lifting or structural use.", "घनत्व संरचना और तापमान पर निर्भर करता है। लागू मानक जाँचें और उठाने या संरचनात्मक उपयोग के लिए योग्य इंजीनियर से परामर्श करें।", "ಸಾಂದ್ರತೆಯು ಸಂಯೋಜನೆ ಮತ್ತು ತಾಪಮಾನವನ್ನು ಅವಲಂಬಿಸಿದೆ. ಅನ್ವಯಿಸುವ ಮಾನದಂಡ ಪರಿಶೀಲಿಸಿ; ಎತ್ತುವಿಕೆ ಅಥವಾ ರಚನಾತ್ಮಕ ಬಳಕೆಗೆ ಅರ್ಹ ಎಂಜಿನಿಯರ್‌ರನ್ನು ಸಂಪರ್ಕಿಸಿ.", "அடர்த்தி கலவை மற்றும் வெப்பநிலையைப் பொறுத்தது. பொருந்தும் தரநிலையைச் சரிபார்த்து, தூக்குதல் அல்லது கட்டமைப்புப் பயன்பாட்டிற்கு தகுதியான பொறியாளரை அணுகவும்."],
        "Density depends on composition and temperature.": ["Density depends on composition and temperature.", "घनत्व संरचना और तापमान पर निर्भर करता है।", "ಸಾಂದ್ರತೆಯು ಸಂಯೋಜನೆ ಮತ್ತು ತಾಪಮಾನವನ್ನು ಅವಲಂಬಿಸಿದೆ.", "அடர்த்தி கலவை மற்றும் வெப்பநிலையைப் பொறுத்தது."],
        "Open the standalone alloy library page": ["Open the standalone alloy library page", "अलग मिश्रधातु संग्रह पृष्ठ खोलें", "ಪ್ರತ್ಯೇಕ ಮಿಶ್ರಲೋಹ ಗ್ರಂಥಾಲಯ ಪುಟ ತೆರೆಯಿರಿ", "தனிப்பட்ட உலோகக் கலவை நூலகப் பக்கத்தைத் திறக்கவும்"],
        "Share link copied.": ["Share link copied.", "साझा लिंक कॉपी हो गया।", "ಹಂಚಿಕೆ ಲಿಂಕ್ ನಕಲಿಸಲಾಗಿದೆ.", "பகிர்வு இணைப்பு நகலெடுக்கப்பட்டது."],
        "The link is selected. Copy it using your browser or keyboard shortcut.": ["The link is selected. Copy it using your browser or keyboard shortcut.", "लिंक चुना गया है। इसे ब्राउज़र या कीबोर्ड शॉर्टकट से कॉपी करें।", "ಲಿಂಕ್ ಆಯ್ಕೆಯಾಗಿದೆ. ಬ್ರೌಸರ್ ಅಥವಾ ಕೀಬೋರ್ಡ್ ಶಾರ್ಟ್‌ಕಟ್ ಬಳಸಿ ನಕಲಿಸಿ.", "இணைப்பு தேர்ந்தெடுக்கப்பட்டது. உலாவி அல்லது விசைப்பலகை குறுக்குவழியால் நகலெடுக்கவும்."],
        "WhatsApp opened with this estimate and its share link.": ["WhatsApp opened with this estimate and its share link.", "इस अनुमान और साझा लिंक के साथ WhatsApp खोला गया।", "ಈ ಅಂದಾಜು ಮತ್ತು ಹಂಚಿಕೆ ಲಿಂಕ್‌ನೊಂದಿಗೆ WhatsApp ತೆರೆಯಲಾಗಿದೆ.", "இந்த மதிப்பீடு மற்றும் பகிர்வு இணைப்புடன் WhatsApp திறக்கப்பட்டது."],
        "Embed code copied.": ["Embed code copied.", "एम्बेड कोड कॉपी हो गया।", "ಎಂಬೆಡ್ ಕೋಡ್ ನಕಲಿಸಲಾಗಿದೆ.", "உட்பொதிப்பு குறியீடு நகலெடுக்கப்பட்டது."],
        "The code is selected. Copy it using your browser or keyboard shortcut.": ["The code is selected. Copy it using your browser or keyboard shortcut.", "कोड चुना गया है। इसे ब्राउज़र या कीबोर्ड शॉर्टकट से कॉपी करें।", "ಕೋಡ್ ಆಯ್ಕೆಯಾಗಿದೆ. ಬ್ರೌಸರ್ ಅಥವಾ ಕೀಬೋರ್ಡ್ ಶಾರ್ಟ್‌ಕಟ್ ಬಳಸಿ ನಕಲಿಸಿ.", "குறியீடு தேர்ந்தெடுக்கப்பட்டது. உலாவி அல்லது விசைப்பலகை குறுக்குவழியால் நகலெடுக்கவும்."],
        "Round bar": ["Round bar", "गोल छड़", "ರೌಂಡ್ ಬಾರ್", "சுற்று கம்பி"],
        "Square bar": ["Square bar", "चौकोर छड़", "ಚೌಕ ಬಾರ್", "சதுரக் கம்பி"],
        "Flat bar": ["Flat bar", "फ्लैट बार", "ಫ್ಲಾಟ್ ಬಾರ್", "தட்டைக் கம்பி"],
        "Plate / sheet": ["Plate / sheet", "प्लेट / शीट", "ಪ್ಲೇಟ್ / ಶೀಟ್", "தகடு / தாள்"],
        "Hex bar": ["Hex bar", "षट्कोणीय छड़", "ಷಡ್ಭುಜ ಬಾರ್", "அறுகோணக் கம்பி"],
        "Round pipe / tube": ["Round pipe / tube", "गोल पाइप / ट्यूब", "ರೌಂಡ್ ಪೈಪ್ / ಟ್ಯೂಬ್", "சுற்றுக் குழாய்"],
        "Square / rectangular hollow section": ["Square / rectangular hollow section", "चौकोर / आयताकार खोखला सेक्शन", "ಚೌಕ / ಆಯತಾಕಾರದ ಹಾಲೊ ಸೆಕ್ಷನ್", "சதுர / செவ்வக வெற்றுப் பகுதி"],
        "Approximate angle": ["Approximate angle", "अनुमानित एंगल", "ಅಂದಾಜು ಆಂಗಲ್", "தோராயமான கோணம்"],
        "Iron alloys": ["Iron alloys", "लौह मिश्रधातुएँ", "ಕಬ್ಬಿಣದ ಮಿಶ್ರಲೋಹಗಳು", "இரும்புக் கலவைகள்"],
        "Copper alloys": ["Copper alloys", "तांबे की मिश्रधातुएँ", "ತಾಮ್ರದ ಮಿಶ್ರಲೋಹಗಳು", "செப்புக் கலவைகள்"],
        "Nickel alloys": ["Nickel alloys", "निकल मिश्रधातुएँ", "ನಿಕಲ್ ಮಿಶ್ರಲೋಹಗಳು", "நிக்கல் கலவைகள்"],
        "Titanium alloys": ["Titanium alloys", "टाइटेनियम मिश्रधातुएँ", "ಟೈಟೇನಿಯಂ ಮಿಶ್ರಲೋಹಗಳು", "டைட்டானியம் கலவைகள்"],
        "Cobalt alloys": ["Cobalt alloys", "कोबाल्ट मिश्रधातुएँ", "ಕೋಬಾಲ್ಟ್ ಮಿಶ್ರಲೋಹಗಳು", "கோபால்ட் கலவைகள்"],
        "Aluminium alloys": ["Aluminium alloys", "एल्युमिनियम मिश्रधातुएँ", "ಅಲ್ಯೂಮಿನಿಯಂ ಮಿಶ್ರಲೋಹಗಳು", "அலுமினியக் கலவைகள்"],
        "Magnesium alloys": ["Magnesium alloys", "मैग्नीशियम मिश्रधातुएँ", "ಮೆಗ್ನೀಸಿಯಮ್ ಮಿಶ್ರಲೋಹಗಳು", "மக்னீசியக் கலவைகள்"],
        "Zinc alloys": ["Zinc alloys", "जस्ता मिश्रधातुएँ", "ಸತುವಿನ ಮಿಶ್ರಲೋಹಗಳು", "துத்தநாகக் கலவைகள்"],
        "Sources ({count})": ["Sources ({count})", "स्रोत ({count})", "ಮೂಲಗಳು ({count})", "ஆதாரங்கள் ({count})"],
        "Inputs are not saved on this device.": ["Inputs are not saved on this device.", "इनपुट इस डिवाइस पर सहेजे नहीं जाते।", "ಇನ್‌ಪುಟ್‌ಗಳನ್ನು ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.", "உள்ளீடுகள் இந்தச் சாதனத்தில் சேமிக்கப்படவில்லை."],
        "Inputs saved in this browser only.": ["Inputs saved in this browser only.", "इनपुट केवल इसी ब्राउज़र में सहेजे गए हैं।", "ಇನ್‌ಪುಟ್‌ಗಳನ್ನು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಉಳಿಸಲಾಗಿದೆ.", "உள்ளீடுகள் இந்த உலாவியில் மட்டுமே சேமிக்கப்பட்டுள்ளன."],
        "Browser storage is unavailable; inputs will not be saved.": ["Browser storage is unavailable; inputs will not be saved.", "ब्राउज़र संग्रहण उपलब्ध नहीं है; इनपुट सहेजे नहीं जाएँगे।", "ಬ್ರೌಸರ್ ಸಂಗ್ರಹಣೆ ಲಭ್ಯವಿಲ್ಲ; ಇನ್‌ಪುಟ್‌ಗಳನ್ನು ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.", "உலாவி சேமிப்பிடம் இல்லை; உள்ளீடுகள் சேமிக்கப்படாது."],
        "Restored from this browser.": ["Restored from this browser.", "इसी ब्राउज़र से पुनर्स्थापित किया गया।", "ಈ ಬ್ರೌಸರ್‌ನಿಂದ ಮರುಸ್ಥಾಪಿಸಲಾಗಿದೆ.", "இந்த உலாவியிலிருந்து மீட்டெடுக்கப்பட்டது."],
        "Browser storage is unavailable; saved inputs could not be restored.": ["Browser storage is unavailable; saved inputs could not be restored.", "ब्राउज़र संग्रहण उपलब्ध नहीं है; सहेजे गए इनपुट पुनर्स्थापित नहीं किए जा सके।", "ಬ್ರೌಸರ್ ಸಂಗ್ರಹಣೆ ಲಭ್ಯವಿಲ್ಲ; ಉಳಿಸಿದ ಇನ್‌ಪುಟ್‌ಗಳನ್ನು ಮರುಸ್ಥಾಪಿಸಲಾಗಲಿಲ್ಲ.", "உலாவி சேமிப்பிடம் இல்லை; சேமித்த உள்ளீடுகளை மீட்டெடுக்க முடியவில்லை."],
        "A dimension is outside the supported numeric range.": ["A dimension is outside the supported numeric range.", "एक आयाम समर्थित संख्यात्मक सीमा से बाहर है।", "ಒಂದು ಅಳತೆ ಬೆಂಬಲಿತ ಸಂಖ್ಯಾ ವ್ಯಾಪ್ತಿಯ ಹೊರಗಿದೆ.", "ஒரு அளவு ஆதரிக்கப்படும் எண் வரம்பிற்கு வெளியே உள்ளது."],
        "Quantity must be a whole number greater than zero.": ["Quantity must be a whole number greater than zero.", "मात्रा शून्य से बड़ी पूर्ण संख्या होनी चाहिए।", "ಪ್ರಮಾಣವು ಶೂನ್ಯಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ಪೂರ್ಣ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು.", "எண்ணிக்கை பூஜ்ஜியத்தை விட அதிகமான முழு எண்ணாக இருக்க வேண்டும்."],
        "The selected material density is invalid.": ["The selected material density is invalid.", "चुनी गई सामग्री का घनत्व अमान्य है।", "ಆಯ್ದ ವಸ್ತುವಿನ ಸಾಂದ್ರತೆ ಅಮಾನ್ಯವಾಗಿದೆ.", "தேர்ந்தெடுக்கப்பட்ட பொருளின் அடர்த்தி தவறானது."],
        "The selected material density must be a positive number.": ["The selected material density must be a positive number.", "चुनी गई सामग्री का घनत्व धनात्मक संख्या होना चाहिए।", "ಆಯ್ದ ವಸ್ತುವಿನ ಸಾಂದ್ರತೆಯು ಧನಾತ್ಮಕ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು.", "தேர்ந்தெடுக்கப்பட்ட பொருளின் அடர்த்தி நேர்ம எண்ணாக இருக்க வேண்டும்."],
        "Unable to calculate this result; check the inputs.": ["Unable to calculate this result; check the inputs.", "यह परिणाम नहीं निकाला जा सका; इनपुट जाँचें।", "ಈ ಫಲಿತಾಂಶವನ್ನು ಲೆಕ್ಕಿಸಲಾಗಲಿಲ್ಲ; ಇನ್‌ಪುಟ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.", "இந்த முடிவைக் கணக்கிட முடியவில்லை; உள்ளீடுகளைச் சரிபார்க்கவும்."],
        "Enter a positive dimension and select a supported unit.": ["Enter a positive dimension and select a supported unit.", "धनात्मक आयाम दर्ज करें और समर्थित इकाई चुनें।", "ಧನಾತ್ಮಕ ಅಳತೆಯನ್ನು ನಮೂದಿಸಿ ಮತ್ತು ಬೆಂಬಲಿತ ಘಟಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ.", "நேர்ம அளவை உள்ளிட்டு ஆதரிக்கப்படும் அலகைத் தேர்ந்தெடுக்கவும்."],
        "Wall thickness must be less than half the outer diameter.": ["Wall thickness must be less than half the outer diameter.", "दीवार की मोटाई बाहरी व्यास के आधे से कम होनी चाहिए।", "ಗೋಡೆಯ ದಪ್ಪವು ಹೊರಗಿನ ವ್ಯಾಸದ ಅರ್ಧಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಬೇಕು.", "சுவர் தடிமன் வெளி விட்டத்தின் பாதிக்கும் குறைவாக இருக்க வேண்டும்."],
        "Wall thickness must be less than half of both outside dimensions.": ["Wall thickness must be less than half of both outside dimensions.", "दीवार की मोटाई दोनों बाहरी आयामों के आधे से कम होनी चाहिए।", "ಗೋಡೆಯ ದಪ್ಪವು ಎರಡೂ ಹೊರಗಿನ ಅಳತೆಗಳ ಅರ್ಧಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಬೇಕು.", "சுவர் தடிமன் இரு வெளி அளவுகளின் பாதிக்கும் குறைவாக இருக்க வேண்டும்."],
        "Angle thickness must be less than both leg lengths.": ["Angle thickness must be less than both leg lengths.", "एंगल की मोटाई दोनों भुजाओं की लंबाई से कम होनी चाहिए।", "ಆಂಗಲ್‌ನ ದಪ್ಪವು ಎರಡೂ ಭುಜಗಳ ಉದ್ದಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಬೇಕು.", "கோணத்தின் தடிமன் இரு கால்களின் நீளத்தையும் விடக் குறைவாக இருக்க வேண்டும்."],
        "This shape formula is not supported.": ["This shape formula is not supported.", "इस आकार का सूत्र समर्थित नहीं है।", "ಈ ಆಕಾರದ ಸೂತ್ರಕ್ಕೆ ಬೆಂಬಲವಿಲ್ಲ.", "இந்த வடிவச் சூத்திரம் ஆதரிக்கப்படவில்லை."],
        "The result is outside the supported numeric range.": ["The result is outside the supported numeric range.", "परिणाम समर्थित संख्यात्मक सीमा से बाहर है।", "ಫಲಿತಾಂಶವು ಬೆಂಬಲಿತ ಸಂಖ್ಯಾ ವ್ಯಾಪ್ತಿಯ ಹೊರಗಿದೆ.", "முடிவு ஆதரிக்கப்படும் எண் வரம்பிற்கு வெளியே உள்ளது."],
        "Enter a positive piece weight and a whole-number quantity greater than zero.": ["Enter a positive piece weight and a whole-number quantity greater than zero.", "टुकड़े का धनात्मक वजन और शून्य से बड़ी पूर्ण संख्या में मात्रा दर्ज करें।", "ಧನಾತ್ಮಕ ಭಾಗದ ತೂಕ ಮತ್ತು ಶೂನ್ಯಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ಪೂರ್ಣ ಸಂಖ್ಯೆಯ ಪ್ರಮಾಣವನ್ನು ನಮೂದಿಸಿ.", "நேர்ம துண்டு எடையையும் பூஜ்ஜியத்தை விட அதிகமான முழு எண்ணிக்கையையும் உள்ளிடவும்."],
        "The total weight is outside the supported numeric range.": ["The total weight is outside the supported numeric range.", "कुल वजन समर्थित संख्यात्मक सीमा से बाहर है।", "ಒಟ್ಟು ತೂಕವು ಬೆಂಬಲಿತ ಸಂಖ್ಯಾ ವ್ಯಾಪ್ತಿಯ ಹೊರಗಿದೆ.", "மொத்த எடை ஆதரிக்கப்படும் எண் வரம்பிற்கு வெளியே உள்ளது."],
        "Weight and price per kg must be non-negative finite numbers.": ["Weight and price per kg must be non-negative finite numbers.", "वजन और प्रति किलोग्राम कीमत ऋणेतर सीमित संख्याएँ होनी चाहिए।", "ತೂಕ ಮತ್ತು ಪ್ರತಿ ಕೆ.ಜಿ. ಬೆಲೆ ಋಣಾತ್ಮಕವಲ್ಲದ ಸೀಮಿತ ಸಂಖ್ಯೆಗಳಾಗಿರಬೇಕು.", "எடையும் ஒரு கிலோ விலையும் எதிர்மறையல்லாத வரையறுக்கப்பட்ட எண்களாக இருக்க வேண்டும்."],
        "The cost is outside the supported numeric range.": ["The cost is outside the supported numeric range.", "लागत समर्थित संख्यात्मक सीमा से बाहर है।", "ವೆಚ್ಚವು ಬೆಂಬಲಿತ ಸಂಖ್ಯಾ ವ್ಯಾಪ್ತಿಯ ಹೊರಗಿದೆ.", "செலவு ஆதரிக்கப்படும் எண் வரம்பிற்கு வெளியே உள்ளது."],
        "Job totals are outside the supported numeric range.": ["Job totals are outside the supported numeric range.", "कार्य का कुल समर्थित संख्यात्मक सीमा से बाहर है।", "ಕೆಲಸದ ಒಟ್ಟು ಮೊತ್ತವು ಬೆಂಬಲಿತ ಸಂಖ್ಯಾ ವ್ಯಾಪ್ತಿಯ ಹೊರಗಿದೆ.", "வேலை மொத்தங்கள் ஆதரிக்கப்படும் எண் வரம்பிற்கு வெளியே உள்ளன."],
        "Weight must be a non-negative finite number.": ["Weight must be a non-negative finite number.", "वजन ऋणेतर सीमित संख्या होना चाहिए।", "ತೂಕವು ಋಣಾತ್ಮಕವಲ್ಲದ ಸೀಮಿತ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು.", "எடை எதிர்மறையல்லாத வரையறுக்கப்பட்ட எண்ணாக இருக்க வேண்டும்."],
        "Select kg or lb as the output unit.": ["Select kg or lb as the output unit.", "आउटपुट इकाई के रूप में kg या lb चुनें।", "ಫಲಿತಾಂಶದ ಘಟಕವಾಗಿ kg ಅಥವಾ lb ಆಯ್ಕೆಮಾಡಿ.", "வெளியீட்டு அலகாக kg அல்லது lb-ஐத் தேர்ந்தெடுக்கவும்."],
        "Substitution: {expression}. Converted dimensions: {dimensions}. Quantity: {quantity}.": ["Substitution: {expression}. Converted dimensions: {dimensions}. Quantity: {quantity}.", "मान रखने पर: {expression}। परिवर्तित आयाम: {dimensions}। मात्रा: {quantity}।", "ಮೌಲ್ಯಗಳನ್ನು ಹಾಕಿದಾಗ: {expression}. ಪರಿವರ್ತಿಸಿದ ಅಳತೆಗಳು: {dimensions}. ಪ್ರಮಾಣ: {quantity}.", "மதிப்புகளைப் பிரதியிட்டால்: {expression}. மாற்றிய அளவுகள்: {dimensions}. எண்ணிக்கை: {quantity}."],
        "Steel weight estimate: {weight}. {url}": ["Steel weight estimate: {weight}. {url}", "स्टील वजन अनुमान: {weight}। {url}", "ಉಕ್ಕಿನ ತೂಕದ ಅಂದಾಜು: {weight}. {url}", "எஃகு எடை மதிப்பீடு: {weight}. {url}"],
        "Diameter": ["Diameter", "व्यास", "ವ್ಯಾಸ", "விட்டம்"],
        "Side": ["Side", "भुजा", "ಬದಿ", "பக்கம்"],
        "Width": ["Width", "चौड़ाई", "ಅಗಲ", "அகலம்"],
        "Thickness": ["Thickness", "मोटाई", "ದಪ್ಪ", "தடிமன்"],
        "Length": ["Length", "लंबाई", "ಉದ್ದ", "நீளம்"],
        "Across flats": ["Across flats", "समतल सतहों के बीच", "ಎದುರು ಸಮತಲಗಳ ನಡುವೆ", "எதிர் தட்டைப் பரப்புகளுக்கு இடையில்"],
        "Outer diameter": ["Outer diameter", "बाहरी व्यास", "ಹೊರಗಿನ ವ್ಯಾಸ", "வெளி விட்டம்"],
        "Wall thickness": ["Wall thickness", "दीवार की मोटाई", "ಗೋಡೆಯ ದಪ್ಪ", "சுவர் தடிமன்"],
        "Outside width": ["Outside width", "बाहरी चौड़ाई", "ಹೊರಗಿನ ಅಗಲ", "வெளி அகலம்"],
        "Outside height": ["Outside height", "बाहरी ऊँचाई", "ಹೊರಗಿನ ಎತ್ತರ", "வெளி உயரம்"],
        "Leg A": ["Leg A", "भुजा A", "ಭುಜ A", "கால் A"],
        "Leg B": ["Leg B", "भुजा B", "ಭುಜ B", "கால் B"],
        "Outside diameter of the solid bar.": ["Outside diameter of the solid bar.", "ठोस छड़ का बाहरी व्यास।", "ಘನ ಬಾರ್‌ನ ಹೊರಗಿನ ವ್ಯಾಸ.", "திடக் கம்பியின் வெளி விட்டம்."],
        "Width of one side of the solid bar.": ["Width of one side of the solid bar.", "ठोस छड़ की एक भुजा की चौड़ाई।", "ಘನ ಬಾರ್‌ನ ಒಂದು ಬದಿಯ ಅಗಲ.", "திடக் கம்பியின் ஒரு பக்க அகலம்."],
        "Width across the flat bar.": ["Width across the flat bar.", "फ्लैट बार की चौड़ाई।", "ಫ್ಲಾಟ್ ಬಾರ್‌ನ ಅಗಲ.", "தட்டைக் கம்பியின் அகலம்."],
        "Thickness of the flat bar.": ["Thickness of the flat bar.", "फ्लैट बार की मोटाई।", "ಫ್ಲಾಟ್ ಬಾರ್‌ನ ದಪ್ಪ.", "தட்டைக் கம்பியின் தடிமன்."],
        "Length of the plate.": ["Length of the plate.", "प्लेट की लंबाई।", "ಪ್ಲೇಟ್‌ನ ಉದ್ದ.", "தகட்டின் நீளம்."],
        "Width of the plate.": ["Width of the plate.", "प्लेट की चौड़ाई।", "ಪ್ಲೇಟ್‌ನ ಅಗಲ.", "தகட்டின் அகலம்."],
        "Distance between opposite parallel faces.": ["Distance between opposite parallel faces.", "विपरीत समानांतर सतहों के बीच की दूरी।", "ಎದುರು ಸಮಾನಾಂತರ ಮುಖಗಳ ನಡುವಿನ ಅಂತರ.", "எதிரெதிர் இணையான தட்டைப் பரப்புகளுக்கு இடையிலான தூரம்."],
        "Outside diameter of the tube.": ["Outside diameter of the tube.", "ट्यूब का बाहरी व्यास।", "ಟ್ಯೂಬ್‌ನ ಹೊರಗಿನ ವ್ಯಾಸ.", "குழாயின் வெளி விட்டம்."],
        "Uniform wall thickness.": ["Uniform wall thickness.", "समान दीवार मोटाई।", "ಏಕರೂಪದ ಗೋಡೆಯ ದಪ್ಪ.", "சீரான சுவர் தடிமன்."],
        "Uniform wall thickness on all sides.": ["Uniform wall thickness on all sides.", "सभी ओर समान दीवार मोटाई।", "ಎಲ್ಲಾ ಬದಿಗಳಲ್ಲೂ ಏಕರೂಪದ ಗೋಡೆಯ ದಪ್ಪ.", "அனைத்து பக்கங்களிலும் ஒரே சுவர் தடிமன்."],
        "Outer width of the section.": ["Outer width of the section.", "सेक्शन की बाहरी चौड़ाई।", "ಸೆಕ್ಷನ್‌ನ ಹೊರಗಿನ ಅಗಲ.", "பகுதியின் வெளி அகலம்."],
        "Outer height of the section.": ["Outer height of the section.", "सेक्शन की बाहरी ऊँचाई।", "ಸೆಕ್ಷನ್‌ನ ಹೊರಗಿನ ಎತ್ತರ.", "பகுதியின் வெளி உயரம்."],
        "Length of one piece.": ["Length of one piece.", "एक टुकड़े की लंबाई।", "ಒಂದು ಭಾಗದ ಉದ್ದ.", "ஒரு துண்டின் நீளம்."],
        "Outside length of the first leg.": ["Outside length of the first leg.", "पहली भुजा की बाहरी लंबाई।", "ಮೊದಲ ಭುಜದ ಹೊರಗಿನ ಉದ್ದ.", "முதல் காலின் வெளி நீளம்."],
        "Outside length of the second leg.": ["Outside length of the second leg.", "दूसरी भुजा की बाहरी लंबाई।", "ಎರಡನೇ ಭುಜದ ಹೊರಗಿನ ಉದ್ದ.", "இரண்டாவது காலின் வெளி நீளம்."],
        "Uniform thickness of both legs.": ["Uniform thickness of both legs.", "दोनों भुजाओं की समान मोटाई।", "ಎರಡೂ ಭುಜಗಳ ಏಕರೂಪದ ದಪ್ಪ.", "இரு கால்களின் ஒரே தடிமன்."],
        "Family option: {family} ({count} materials)": ["{family} ({count} materials)", "{family} ({count} सामग्री)", "{family} ({count} ವಸ್ತುಗಳು)", "{family} ({count} பொருட்கள்)"],
        "Compare {count} useful alloy and material references across {families} metal families. Equivalences are indicative, not certification.": ["Compare {count} useful alloy and material references across {families} metal families. Equivalences are indicative, not certification.", "{families} धातु परिवारों में {count} उपयोगी मिश्रधातु और सामग्री संदर्भों की तुलना करें। समतुल्य नाम केवल संकेतात्मक हैं, प्रमाणन नहीं।", "{families} ಲೋಹದ ಕುಟುಂಬಗಳಲ್ಲಿನ {count} ಉಪಯುಕ್ತ ಮಿಶ್ರಲೋಹ ಮತ್ತು ವಸ್ತು ಉಲ್ಲೇಖಗಳನ್ನು ಹೋಲಿಸಿ. ಸಮಾನ ಹೆಸರುಗಳು ಸೂಚಕ ಮಾತ್ರ, ಪ್ರಮಾಣೀಕರಣವಲ್ಲ.", "{families} உலோக வகைகளில் உள்ள {count} பயனுள்ள உலோகக் கலவை மற்றும் பொருள் குறிப்புகளை ஒப்பிடவும். இணைப் பெயர்கள் வழிகாட்டுதலுக்கானவை; சான்றிதழ் அல்ல."],
        "Search Indian and international designations across {count} alloy entries.": ["Search Indian and international designations across {count} alloy entries.", "{count} मिश्रधातु प्रविष्टियों में भारतीय और अंतरराष्ट्रीय नाम खोजें।", "{count} ಮಿಶ್ರಲೋಹ ನಮೂದುಗಳಲ್ಲಿ ಭಾರತೀಯ ಮತ್ತು ಅಂತರರಾಷ್ಟ್ರೀಯ ಹೆಸರುಗಳನ್ನು ಹುಡುಕಿ.", "{count} உலோகக் கலவை பதிவுகளில் இந்திய மற்றும் சர்வதேசப் பெயர்களைத் தேடவும்."],
        "Density reference and calculator links for {material}.": ["Density reference and calculator links for {material}.", "{material} के लिए घनत्व संदर्भ और कैलकुलेटर लिंक।", "{material} ಗಾಗಿ ಸಾಂದ್ರತೆಯ ಉಲ್ಲೇಖ ಮತ್ತು ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಲಿಂಕ್‌ಗಳು.", "{material} க்கான அடர்த்திக் குறிப்பு மற்றும் கணிப்பான் இணைப்புகள்."],
        "Grade data verified on {date}.": ["Grade data verified on {date}.", "ग्रेड डेटा {date} को सत्यापित किया गया।", "ಗ್ರೇಡ್ ಮಾಹಿತಿಯನ್ನು {date} ರಂದು ಪರಿಶೀಲಿಸಲಾಗಿದೆ.", "தரவு {date} அன்று சரிபார்க்கப்பட்டது."],
        "calculators": ["calculators", "कैलकुलेटर", "ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು", "கணிப்பான்கள்"],
        "weight calculator": ["weight calculator", "वजन कैलकुलेटर", "ತೂಕದ ಕ್ಯಾಲ್ಕುಲೇಟರ್", "எடை கணிப்பான்"],
        "Weight Formula": ["Weight Formula", "वजन सूत्र", "ತೂಕದ ಸೂತ್ರ", "எடைச் சூத்திரம்"],
        "Material Properties": ["Material Properties", "सामग्री के गुण", "ವಸ್ತುವಿನ ಗುಣಲಕ್ಷಣಗಳು", "பொருளின் பண்புகள்"],
        "Total weight:": ["Total weight:", "कुल वजन:", "ಒಟ್ಟು ತೂಕ:", "மொத்த எடை:"],
        "Estimated total cost (entered currency):": ["Estimated total cost (entered currency):", "अनुमानित कुल लागत (दर्ज मुद्रा):", "ಅಂದಾಜು ಒಟ್ಟು ವೆಚ್ಚ (ನಮೂದಿಸಿದ ಕರೆನ್ಸಿ):", "மதிப்பிடப்பட்ட மொத்தச் செலவு (உள்ளிட்ட நாணயம்):"],
        "More": ["More", "अधिक", "ಇನ್ನಷ್ಟು", "மேலும்"],
        "material data": ["material data", "सामग्री डेटा", "ವಸ್ತುಗಳ ಮಾಹಿತಿ", "பொருள் தரவு"],
    };

    const additionalMessages = {
        hi: {
            "Workbook format · demonstration only": "वर्कबुक प्रारूप · केवल प्रदर्शन के लिए", "Sample workbook preview": "नमूना वर्कबुक पूर्वावलोकन",
            "See the layout of a multi-sheet alloy and weight workbook. The quote summary is filterable and ready for you to build a PivotTable.": "बहु-शीट मिश्रधातु और वजन वर्कबुक का प्रारूप देखें। कोट सारांश फ़िल्टर किया जा सकता है और PivotTable बनाने के लिए तैयार है।",
            "Sample workbook notice": "नमूना वर्कबुक सूचना", "Sample workbook only.": "केवल नमूना वर्कबुक।",
            "This is a dummy format preview, not a paid download; no payment is collected.": "यह केवल प्रारूप का नमूना है, सशुल्क डाउनलोड नहीं; कोई भुगतान नहीं लिया जाता।",
            "Download sample workbook (.xlsx)": "नमूना वर्कबुक डाउनलोड करें (.xlsx)", "Workbook sheets": "वर्कबुक शीट",
            "Filterable alloy-and-shape rows prepared for a user-created Excel PivotTable; prices are blank.": "उपयोगकर्ता द्वारा Excel PivotTable बनाने के लिए फ़िल्टर योग्य मिश्रधातु और आकार की पंक्तियाँ; कीमतें खाली हैं।",
            "Supported shape names, formula identifiers, formulas, and dimension inputs.": "समर्थित आकारों के नाम, सूत्र पहचान, सूत्र और आयाम इनपुट।",
            "Blank user-entered currency and unit-price fields; no live market prices are supplied.": "उपयोगकर्ता द्वारा भरी जाने वाली मुद्रा और इकाई-दर की जगहें खाली हैं; वर्तमान बाजार भाव नहीं दिए गए हैं।",
            "Preview the sample alloy workbook": "नमूना मिश्रधातु वर्कबुक देखें", "Return to Dhatu home": "धातु मुख्य पृष्ठ पर लौटें"
        },
        kn: {
            "Workbook format · demonstration only": "ವರ್ಕ್‌ಬುಕ್ ಮಾದರಿ · ಪ್ರದರ್ಶನಕ್ಕಾಗಿ ಮಾತ್ರ", "Sample workbook preview": "ಮಾದರಿ ವರ್ಕ್‌ಬುಕ್ ಪೂರ್ವವೀಕ್ಷಣೆ",
            "See the layout of a multi-sheet alloy and weight workbook. The quote summary is filterable and ready for you to build a PivotTable.": "ಬಹು-ಹಾಳೆಗಳ ಮಿಶ್ರಲೋಹ ಮತ್ತು ತೂಕದ ವರ್ಕ್‌ಬುಕ್ ವಿನ್ಯಾಸವನ್ನು ನೋಡಿ. ಬೆಲೆ ಸಾರಾಂಶವನ್ನು ಫಿಲ್ಟರ್ ಮಾಡಿ PivotTable ರಚಿಸಬಹುದು.",
            "Sample workbook notice": "ಮಾದರಿ ವರ್ಕ್‌ಬುಕ್ ಸೂಚನೆ", "Sample workbook only.": "ಮಾದರಿ ವರ್ಕ್‌ಬುಕ್ ಮಾತ್ರ.",
            "This is a dummy format preview, not a paid download; no payment is collected.": "ಇದು ಮಾದರಿ ವಿನ್ಯಾಸದ ಪೂರ್ವವೀಕ್ಷಣೆ ಮಾತ್ರ; ಪಾವತಿಸಿದ ಡೌನ್‌ಲೋಡ್ ಅಲ್ಲ ಮತ್ತು ಹಣ ಪಡೆಯುವುದಿಲ್ಲ.",
            "Download sample workbook (.xlsx)": "ಮಾದರಿ ವರ್ಕ್‌ಬುಕ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ (.xlsx)", "Workbook sheets": "ವರ್ಕ್‌ಬುಕ್ ಹಾಳೆಗಳು",
            "Filterable alloy-and-shape rows prepared for a user-created Excel PivotTable; prices are blank.": "ಬಳಕೆದಾರರ Excel PivotTable ಗಾಗಿ ಫಿಲ್ಟರ್ ಮಾಡಬಹುದಾದ ಮಿಶ್ರಲೋಹ ಮತ್ತು ಆಕಾರದ ಸಾಲುಗಳು; ಬೆಲೆಗಳು ಖಾಲಿ.",
            "Supported shape names, formula identifiers, formulas, and dimension inputs.": "ಬೆಂಬಲಿತ ಆಕಾರದ ಹೆಸರುಗಳು, ಸೂತ್ರ ಗುರುತುಗಳು, ಸೂತ್ರಗಳು ಮತ್ತು ಅಳತೆಯ ನಮೂದುಗಳು.",
            "Blank user-entered currency and unit-price fields; no live market prices are supplied.": "ಬಳಕೆದಾರರು ತುಂಬಬೇಕಾದ ಕರೆನ್ಸಿ ಮತ್ತು ಘಟಕ ಬೆಲೆಯ ಜಾಗಗಳು ಖಾಲಿ; ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳಿಲ್ಲ.",
            "Preview the sample alloy workbook": "ಮಾದರಿ ಮಿಶ್ರಲೋಹ ವರ್ಕ್‌ಬುಕ್ ವೀಕ್ಷಿಸಿ", "Return to Dhatu home": "ಧಾತು ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ"
        },
        ta: {
            "Workbook format · demonstration only": "பணிப்புத்தக வடிவம் · விளக்கத்திற்காக மட்டும்", "Sample workbook preview": "மாதிரி பணிப்புத்தக முன்னோட்டம்",
            "See the layout of a multi-sheet alloy and weight workbook. The quote summary is filterable and ready for you to build a PivotTable.": "பல தாள்கள் கொண்ட உலோகக் கலவை மற்றும் எடை பணிப்புத்தக வடிவத்தைப் பாருங்கள். விலைச் சுருக்கத்தை வடிகட்டி PivotTable உருவாக்கலாம்.",
            "Sample workbook notice": "மாதிரி பணிப்புத்தக அறிவிப்பு", "Sample workbook only.": "மாதிரி பணிப்புத்தகம் மட்டுமே.",
            "This is a dummy format preview, not a paid download; no payment is collected.": "இது மாதிரி வடிவ முன்னோட்டம் மட்டுமே; கட்டணப் பதிவிறக்கம் அல்ல, பணம் வசூலிக்கப்படாது.",
            "Download sample workbook (.xlsx)": "மாதிரி பணிப்புத்தகத்தைப் பதிவிறக்கவும் (.xlsx)", "Workbook sheets": "பணிப்புத்தகத் தாள்கள்",
            "Filterable alloy-and-shape rows prepared for a user-created Excel PivotTable; prices are blank.": "பயனர் Excel PivotTable உருவாக்குவதற்கான வடிகட்டக்கூடிய உலோகக் கலவை மற்றும் வடிவ வரிசைகள்; விலைகள் காலியாக உள்ளன.",
            "Supported shape names, formula identifiers, formulas, and dimension inputs.": "ஆதரிக்கப்படும் வடிவப் பெயர்கள், சூத்திர அடையாளங்கள், சூத்திரங்கள், அளவு உள்ளீடுகள்.",
            "Blank user-entered currency and unit-price fields; no live market prices are supplied.": "பயனர் நிரப்ப வேண்டிய நாணயம் மற்றும் அலகு விலைப் புலங்கள் காலியாக உள்ளன; சந்தை விலைகள் வழங்கப்படவில்லை.",
            "Preview the sample alloy workbook": "மாதிரி உலோகக் கலவை பணிப்புத்தகத்தைப் பாருங்கள்", "Return to Dhatu home": "தாது முகப்புக்குத் திரும்பவும்"
        },
        bn: {
            "Language": "ভাষা", "Select language": "ভাষা নির্বাচন করুন", "Skip to content": "মূল বিষয়বস্তুতে যান",
            "Main navigation": "প্রধান নেভিগেশন", "Home": "হোম", "Calculator": "ক্যালকুলেটর", "Alloy library": "সংকর ধাতুর সংগ্রহ",
            "Material data": "উপাদানের তথ্য", "Alloy sources": "সংকর ধাতুর সূত্র", "Job sheet": "কাজের শিট", "Embed tools": "এম্বেড টুল",
            "More references": "আরও তথ্যসূত্র", "Sourced material data": "সূত্রসহ উপাদানের তথ্য", "Density references": "ঘনত্বের তথ্যসূত্র",
            "Formula references": "সূত্রের তথ্যসূত্র", "Alloy designation sources": "সংকর ধাতুর নামকরণের সূত্র",
            "Engineering references · built for metalwork": "প্রকৌশল তথ্যসূত্র · ধাতুর কাজের জন্য",
            "From raw metal to tested part.": "কাঁচা ধাতু থেকে পরীক্ষিত যন্ত্রাংশ পর্যন্ত।",
            "Calculate a component": "যন্ত্রাংশের ওজন হিসাব করুন", "Explore alloy library": "সংকর ধাতুর সংগ্রহ দেখুন",
            "Weight calculator": "ওজন ক্যালকুলেটর", "Calculate a metal component": "ধাতব যন্ত্রাংশের ওজন হিসাব করুন",
            "Alloy family": "সংকর ধাতুর পরিবার", "Choose an alloy family": "সংকর ধাতুর পরিবার বেছে নিন",
            "Type of object": "বস্তুর ধরন", "Choose an object type": "বস্তুর ধরন বেছে নিন",
            "Alloy equivalents": "সংকর ধাতুর সমতুল্য নাম", "Sourced reference data": "সূত্রসহ তথ্য",
            "Materials, densities & formulas": "উপাদান, ঘনত্ব ও সূত্র", "Composition": "সংগঠন", "Mechanical properties": "যান্ত্রিক বৈশিষ্ট্য",
            "Physical properties": "ভৌত বৈশিষ্ট্য", "Magnetic properties": "চৌম্বকীয় বৈশিষ্ট্য", "Electrical properties": "বৈদ্যুতিক বৈশিষ্ট্য",
            "Density": "ঘনত্ব", "Family": "পরিবার", "Indian designation": "ভারতীয় নাম", "International equivalents / synonyms": "আন্তর্জাতিক সমতুল্য / প্রতিশব্দ",
            "Quantity": "পরিমাণ", "Price per kg": "প্রতি কেজির দাম", "Weight unit": "ওজনের একক", "Calculate weight": "ওজন হিসাব করুন",
            "Estimated weight": "আনুমানিক ওজন", "Weight per piece": "প্রতি টুকরোর ওজন", "Total weight": "মোট ওজন",
            "Share this calculation": "এই হিসাবটি শেয়ার করুন", "Copy link": "লিংক কপি করুন", "Add item": "আইটেম যোগ করুন",
            "Clear saved job": "সংরক্ষিত কাজ মুছুন", "Print job sheet": "কাজের শিট প্রিন্ট করুন", "Download CSV": "CSV ডাউনলোড করুন",
            "Sample workbook preview": "নমুনা ওয়ার্কবুকের পূর্বরূপ", "Workbook format · demonstration only": "ওয়ার্কবুকের ধরন · শুধু প্রদর্শনের জন্য",
            "Download sample workbook (.xlsx)": "নমুনা ওয়ার্কবুক ডাউনলোড করুন (.xlsx)", "Workbook sheets": "ওয়ার্কবুকের শিট",
            "Quote Summary": "দর-সারাংশ", "Alloy Index": "সংকর ধাতুর তালিকা", "Alloy Properties": "সংকর ধাতুর বৈশিষ্ট্য",
            "Shape Types": "আকারের ধরন", "Pricing": "দর", "Alloy / grade": "সংকর ধাতু / গ্রেড", "Density kg/m³": "ঘনত্ব kg/m³",
            "Unit price per kg": "প্রতি কেজির একক দর", "Currency": "মুদ্রা", "Sample workbook only": "শুধু নমুনা ওয়ার্কবুক",
            "No live market prices": "বাজারের বর্তমান দর নেই", "Iron alloys": "লোহার সংকর ধাতু", "Copper alloys": "তামার সংকর ধাতু",
            "Nickel alloys": "নিকেলের সংকর ধাতু", "Titanium alloys": "টাইটানিয়ামের সংকর ধাতু", "Cobalt alloys": "কোবাল্টের সংকর ধাতু",
            "Aluminium alloys": "অ্যালুমিনিয়ামের সংকর ধাতু", "Round bar": "গোল দণ্ড", "Square bar": "বর্গাকার দণ্ড",
            "Flat bar": "সমতল দণ্ড", "Plate / sheet": "প্লেট / পাত", "Hex bar": "ষড়ভুজ দণ্ড",
            "Round pipe / tube": "গোল পাইপ / টিউব", "Approximate angle": "আনুমানিক অ্যাঙ্গেল",
            "Workbook format · demonstration only": "ওয়ার্কবুকের ধরন · শুধু প্রদর্শনের জন্য",
            "Sample workbook preview": "নমুনা ওয়ার্কবুকের পূর্বরূপ", "Preview the sample alloy workbook": "নমুনা সংকর ধাতুর ওয়ার্কবুক দেখুন",
            "See the layout of a multi-sheet alloy and weight workbook. The quote summary is filterable and ready for you to build a PivotTable.": "একাধিক শিটের সংকর ধাতু ও ওজন ওয়ার্কবুকের বিন্যাস দেখুন। দর-সারাংশ ফিল্টার করা যায় এবং PivotTable তৈরির জন্য প্রস্তুত।",
            "Sample workbook notice": "নমুনা ওয়ার্কবুকের বিজ্ঞপ্তি",
            "Sample workbook only.": "শুধু নমুনা ওয়ার্কবুক।",
            "This is a dummy format preview, not a paid download; no payment is collected.": "এটি ওয়ার্কবুকের নমুনা বিন্যাস, অর্থপ্রদত্ত ডাউনলোড নয়; কোনো অর্থ নেওয়া হয় না।",
            "Download sample workbook (.xlsx)": "নমুনা ওয়ার্কবুক ডাউনলোড করুন (.xlsx)", "Workbook sheets": "ওয়ার্কবুকের শিট",
            "Filterable alloy-and-shape rows prepared for a user-created Excel PivotTable; prices are blank.": "ব্যবহারকারীর Excel PivotTable তৈরির জন্য ফিল্টারযোগ্য সংকর ধাতু ও আকারের সারি; দাম ফাঁকা।",
            "Supported shape names, formula identifiers, formulas, and dimension inputs.": "সমর্থিত আকারের নাম, সূত্র শনাক্তকারী, সূত্র ও মাত্রার ইনপুট।",
            "Blank user-entered currency and unit-price fields; no live market prices are supplied.": "ব্যবহারকারীর মুদ্রা ও একক দরের ঘর ফাঁকা; বাজারের বর্তমান দর দেওয়া হয়নি।",
            "Sheet": "শিট", "Return to Dhatu home": "Dhatu-এর মূল পৃষ্ঠায় ফিরুন"
        },
        mr: {
            "Language": "भाषा", "Select language": "भाषा निवडा", "Skip to content": "मुख्य मजकुराकडे जा",
            "Main navigation": "मुख्य नेव्हिगेशन", "Home": "मुख्यपृष्ठ", "Calculator": "गणक", "Alloy library": "मिश्रधातू संग्रह",
            "Material data": "साहित्य माहिती", "Alloy sources": "मिश्रधातू स्रोत", "Job sheet": "कामाची पत्रिका", "Embed tools": "एम्बेड साधने",
            "More references": "अधिक संदर्भ", "Sourced material data": "स्रोतांसह साहित्य माहिती", "Density references": "घनता संदर्भ",
            "Formula references": "सूत्र संदर्भ", "Alloy designation sources": "मिश्रधातू नामनिर्देशन स्रोत",
            "Engineering references · built for metalwork": "अभियांत्रिकी संदर्भ · धातुकामासाठी",
            "From raw metal to tested part.": "कच्च्या धातूपासून तपासलेल्या भागापर्यंत.",
            "Calculate a component": "भागाचे वजन मोजा", "Explore alloy library": "मिश्रधातू संग्रह पाहा",
            "Weight calculator": "वजन गणक", "Calculate a metal component": "धातूच्या भागाचे वजन मोजा",
            "Alloy family": "मिश्रधातूचा प्रकार", "Choose an alloy family": "मिश्रधातूचा प्रकार निवडा",
            "Type of object": "वस्तूचा प्रकार", "Choose an object type": "वस्तूचा प्रकार निवडा",
            "Alloy equivalents": "मिश्रधातू समतुल्य", "Sourced reference data": "स्रोताधारित संदर्भ माहिती",
            "Materials, densities & formulas": "साहित्य, घनता आणि सूत्रे", "Composition": "रचना", "Mechanical properties": "यांत्रिक गुणधर्म",
            "Physical properties": "भौतिक गुणधर्म", "Magnetic properties": "चुंबकीय गुणधर्म", "Electrical properties": "विद्युत गुणधर्म",
            "Density": "घनता", "Family": "प्रकार", "Indian designation": "भारतीय नामनिर्देश", "International equivalents / synonyms": "आंतरराष्ट्रीय समतुल्य / समानार्थी नावे",
            "Quantity": "संख्या", "Price per kg": "प्रति किलो किंमत", "Weight unit": "वजनाचे एकक", "Calculate weight": "वजन मोजा",
            "Estimated weight": "अंदाजे वजन", "Weight per piece": "प्रति नग वजन", "Total weight": "एकूण वजन",
            "Share this calculation": "ही गणना सामायिक करा", "Copy link": "दुवा कॉपी करा", "Add item": "वस्तू जोडा",
            "Clear saved job": "जतन केलेले काम पुसा", "Print job sheet": "कामाची पत्रिका छापा", "Download CSV": "CSV डाउनलोड करा",
            "Sample workbook preview": "नमुना वर्कबुक पूर्वावलोकन", "Workbook format · demonstration only": "वर्कबुक स्वरूप · केवळ प्रात्यक्षिक",
            "Download sample workbook (.xlsx)": "नमुना वर्कबुक डाउनलोड करा (.xlsx)", "Workbook sheets": "वर्कबुकमधील पत्रके",
            "Quote Summary": "दर सारांश", "Alloy Index": "मिश्रधातू सूची", "Alloy Properties": "मिश्रधातू गुणधर्म",
            "Shape Types": "आकार प्रकार", "Pricing": "किंमत", "Alloy / grade": "मिश्रधातू / ग्रेड", "Density kg/m³": "घनता kg/m³",
            "Unit price per kg": "प्रति किलो दर", "Currency": "चलन", "Sample workbook only": "फक्त नमुना वर्कबुक",
            "No live market prices": "बाजारातील चालू किंमती नाहीत", "Iron alloys": "लोह मिश्रधातू", "Copper alloys": "तांबे मिश्रधातू",
            "Nickel alloys": "निकेल मिश्रधातू", "Titanium alloys": "टायटॅनियम मिश्रधातू", "Cobalt alloys": "कोबाल्ट मिश्रधातू",
            "Aluminium alloys": "अॅल्युमिनियम मिश्रधातू", "Round bar": "गोल दांडा", "Square bar": "चौकोनी दांडा",
            "Flat bar": "सपाट दांडा", "Plate / sheet": "प्लेट / पत्रा", "Hex bar": "षट्कोनी दांडा",
            "Round pipe / tube": "गोल पाइप / नळी", "Approximate angle": "अंदाजे कोन",
            "Workbook format · demonstration only": "वर्कबुक स्वरूप · केवळ प्रात्यक्षिक",
            "Sample workbook preview": "नमुना वर्कबुक पूर्वावलोकन", "Preview the sample alloy workbook": "नमुना मिश्रधातू वर्कबुक पाहा",
            "See the layout of a multi-sheet alloy and weight workbook. The quote summary is filterable and ready for you to build a PivotTable.": "अनेक पत्रकांच्या मिश्रधातू आणि वजन वर्कबुकचे स्वरूप पाहा. दर-सारांश फिल्टर करता येतो आणि PivotTable तयार करण्यासाठी वापरता येतो.",
            "Sample workbook notice": "नमुना वर्कबुक सूचना", "Sample workbook only.": "फक्त नमुना वर्कबुक.",
            "This is a dummy format preview, not a paid download; no payment is collected.": "हे केवळ नमुना स्वरूपाचे पूर्वावलोकन आहे, सशुल्क डाउनलोड नाही; कोणतेही पैसे घेतले जात नाहीत.",
            "Download sample workbook (.xlsx)": "नमुना वर्कबुक डाउनलोड करा (.xlsx)", "Workbook sheets": "वर्कबुकमधील पत्रके",
            "Filterable alloy-and-shape rows prepared for a user-created Excel PivotTable; prices are blank.": "वापरकर्त्याने Excel PivotTable तयार करण्यासाठी फिल्टर करता येणाऱ्या मिश्रधातू व आकाराच्या ओळी; किंमती रिकाम्या.",
            "Supported shape names, formula identifiers, formulas, and dimension inputs.": "समर्थित आकारांची नावे, सूत्र ओळख, सूत्रे आणि परिमाण इनपुट.",
            "Blank user-entered currency and unit-price fields; no live market prices are supplied.": "वापरकर्त्याने भरायची चलन आणि प्रति-एकक किंमत क्षेत्रे रिकामी; बाजारभाव दिलेले नाहीत.",
            "Sheet": "पत्रक", "Return to Dhatu home": "Dhatu मुख्यपृष्ठावर परत जा"
        },
        gu: {
            "Language": "ભાષા", "Select language": "ભાષા પસંદ કરો", "Skip to content": "મુખ્ય સામગ્રી પર જાઓ",
            "Main navigation": "મુખ્ય નેવિગેશન", "Home": "મુખ્ય પૃષ્ઠ", "Calculator": "ગણતરીકાર", "Alloy library": "મિશ્રધાતુ સંગ્રહ",
            "Material data": "સામગ્રીની માહિતી", "Alloy sources": "મિશ્રધાતુના સ્રોત", "Job sheet": "કાર્યપત્રક", "Embed tools": "એમ્બેડ સાધનો",
            "More references": "વધુ સંદર્ભો", "Sourced material data": "સ્રોત સાથેની સામગ્રી માહિતી", "Density references": "ઘનતાના સંદર્ભો",
            "Formula references": "સૂત્રના સંદર્ભો", "Alloy designation sources": "મિશ્રધાતુ નામકરણના સ્રોત",
            "Engineering references · built for metalwork": "એન્જિનિયરિંગ સંદર્ભો · ધાતુકામ માટે",
            "From raw metal to tested part.": "કાચી ધાતુથી પરીક્ષણ કરેલા ભાગ સુધી.",
            "Calculate a component": "ભાગનું વજન ગણો", "Explore alloy library": "મિશ્રધાતુ સંગ્રહ જુઓ",
            "Weight calculator": "વજન ગણતરીકાર", "Calculate a metal component": "ધાતુના ભાગનું વજન ગણો",
            "Alloy family": "મિશ્રધાતુનો પરિવાર", "Choose an alloy family": "મિશ્રધાતુનો પરિવાર પસંદ કરો",
            "Type of object": "વસ્તુનો પ્રકાર", "Choose an object type": "વસ્તુનો પ્રકાર પસંદ કરો",
            "Alloy equivalents": "મિશ્રધાતુના સમકક્ષ", "Sourced reference data": "સ્રોત આધારિત સંદર્ભ માહિતી",
            "Materials, densities & formulas": "સામગ્રી, ઘનતા અને સૂત્રો", "Composition": "રચના", "Mechanical properties": "યાંત્રિક ગુણધર્મો",
            "Physical properties": "ભૌતિક ગુણધર્મો", "Magnetic properties": "ચુંબકીય ગુણધર્મો", "Electrical properties": "વિદ્યુત ગુણધર્મો",
            "Density": "ઘનતા", "Family": "પરિવાર", "Indian designation": "ભારતીય નામ", "International equivalents / synonyms": "આંતરરાષ્ટ્રીય સમકક્ષ / સમાન નામો",
            "Quantity": "જથ્થો", "Price per kg": "પ્રતિ કિલો કિંમત", "Weight unit": "વજનનું એકમ", "Calculate weight": "વજન ગણો",
            "Estimated weight": "અંદાજિત વજન", "Weight per piece": "દરેક ટુકડાનું વજન", "Total weight": "કુલ વજન",
            "Share this calculation": "આ ગણતરી શેર કરો", "Copy link": "લિંક કૉપી કરો", "Add item": "વસ્તુ ઉમેરો",
            "Clear saved job": "સાચવેલું કાર્ય સાફ કરો", "Print job sheet": "કાર્યપત્રક છાપો", "Download CSV": "CSV ડાઉનલોડ કરો",
            "Sample workbook preview": "નમૂના વર્કબુક પૂર્વાવલોકન", "Workbook format · demonstration only": "વર્કબુકનું સ્વરૂપ · માત્ર પ્રદર્શન માટે",
            "Download sample workbook (.xlsx)": "નમૂના વર્કબુક ડાઉનલોડ કરો (.xlsx)", "Workbook sheets": "વર્કબુકની શીટ્સ",
            "Quote Summary": "ભાવ સારાંશ", "Alloy Index": "મિશ્રધાતુ સૂચિ", "Alloy Properties": "મિશ્રધાતુના ગુણધર્મો",
            "Shape Types": "આકારના પ્રકાર", "Pricing": "કિંમત", "Alloy / grade": "મિશ્રધાતુ / ગ્રેડ", "Density kg/m³": "ઘનતા kg/m³",
            "Unit price per kg": "પ્રતિ કિલો એકમ કિંમત", "Currency": "ચલણ", "Sample workbook only": "માત્ર નમૂના વર્કબુક",
            "No live market prices": "બજારની હાલની કિંમતો નથી", "Iron alloys": "લોખંડની મિશ્રધાતુઓ", "Copper alloys": "તાંબાની મિશ્રધાતુઓ",
            "Nickel alloys": "નિકલની મિશ્રધાતુઓ", "Titanium alloys": "ટાઇટેનિયમની મિશ્રધાતુઓ", "Cobalt alloys": "કોબાલ્ટની મિશ્રધાતુઓ",
            "Aluminium alloys": "એલ્યુમિનિયમની મિશ્રધાતુઓ", "Round bar": "ગોળ સળિયો", "Square bar": "ચોરસ સળિયો",
            "Flat bar": "સપાટ સળિયો", "Plate / sheet": "પ્લેટ / શીટ", "Hex bar": "ષટ્કોણ સળિયો",
            "Round pipe / tube": "ગોળ પાઇપ / ટ્યુબ", "Approximate angle": "અંદાજિત એંગલ",
            "Workbook format · demonstration only": "વર્કબુકનું સ્વરૂપ · માત્ર પ્રદર્શન માટે",
            "Sample workbook preview": "નમૂના વર્કબુક પૂર્વાવલોકન", "Preview the sample alloy workbook": "નમૂના મિશ્રધાતુ વર્કબુક જુઓ",
            "See the layout of a multi-sheet alloy and weight workbook. The quote summary is filterable and ready for you to build a PivotTable.": "બહુ-શીટવાળી મિશ્રધાતુ અને વજન વર્કબુકનું સ્વરૂપ જુઓ. ભાવ સારાંશ ફિલ્ટર કરી શકાય છે અને PivotTable બનાવવા માટે તૈયાર છે.",
            "Sample workbook notice": "નમૂના વર્કબુકની નોંધ", "Sample workbook only.": "માત્ર નમૂના વર્કબુક.",
            "This is a dummy format preview, not a paid download; no payment is collected.": "આ માત્ર નમૂનાના સ્વરૂપનું પૂર્વાવલોકન છે, ચૂકવેલ ડાઉનલોડ નથી; કોઈ ચુકવણી લેવામાં આવતી નથી.",
            "Download sample workbook (.xlsx)": "નમૂના વર્કબુક ડાઉનલોડ કરો (.xlsx)", "Workbook sheets": "વર્કબુકની શીટ્સ",
            "Filterable alloy-and-shape rows prepared for a user-created Excel PivotTable; prices are blank.": "વપરાશકર્તા Excel PivotTable બનાવી શકે તે માટે ફિલ્ટર કરી શકાય તેવી મિશ્રધાતુ અને આકારની પંક્તિઓ; કિંમતો ખાલી છે.",
            "Supported shape names, formula identifiers, formulas, and dimension inputs.": "સમર્થિત આકારનાં નામ, સૂત્ર ઓળખ, સૂત્રો અને પરિમાણ ઇનપુટ.",
            "Blank user-entered currency and unit-price fields; no live market prices are supplied.": "વપરાશકર્તા ભરે તે ચલણ અને એકમ-કિંમતનાં ખાનાં ખાલી છે; બજારના વર્તમાન ભાવ આપવામાં આવતા નથી.",
            "Sheet": "શીટ", "Return to Dhatu home": "Dhatuના મુખ્ય પૃષ્ઠ પર પાછા જાઓ"
        },
        te: {
            "Language": "భాష", "Select language": "భాషను ఎంచుకోండి", "Skip to content": "ప్రధాన విషయానికి వెళ్లండి",
            "Main navigation": "ప్రధాన నావిగేషన్", "Home": "హోమ్", "Calculator": "కాలిక్యులేటర్", "Alloy library": "మిశ్రమలోహాల జాబితా",
            "Material data": "పదార్థ సమాచారం", "Alloy sources": "మిశ్రమలోహ మూలాలు", "Job sheet": "పని పత్రం", "Embed tools": "ఎంబెడ్ సాధనాలు",
            "More references": "మరిన్ని సూచనలు", "Sourced material data": "మూలాలతో కూడిన పదార్థ సమాచారం", "Density references": "సాంద్రత సూచనలు",
            "Formula references": "సూత్ర సూచనలు", "Alloy designation sources": "మిశ్రమలోహ పేర్ల మూలాలు",
            "Engineering references · built for metalwork": "ఇంజినీరింగ్ సూచనలు · లోహ పనుల కోసం",
            "From raw metal to tested part.": "ముడి లోహం నుంచి పరీక్షించిన భాగం వరకు.",
            "Calculate a component": "భాగం బరువును లెక్కించండి", "Explore alloy library": "మిశ్రమలోహాల జాబితాను చూడండి",
            "Weight calculator": "బరువు కాలిక్యులేటర్", "Calculate a metal component": "లోహ భాగం బరువును లెక్కించండి",
            "Alloy family": "మిశ్రమలోహ కుటుంబం", "Choose an alloy family": "మిశ్రమలోహ కుటుంబాన్ని ఎంచుకోండి",
            "Type of object": "వస్తువు రకం", "Choose an object type": "వస్తువు రకాన్ని ఎంచుకోండి",
            "Alloy equivalents": "మిశ్రమలోహ సమాన పేర్లు", "Sourced reference data": "మూలాధార సూచన సమాచారం",
            "Materials, densities & formulas": "పదార్థాలు, సాంద్రతలు మరియు సూత్రాలు", "Composition": "కూర్పు", "Mechanical properties": "యాంత్రిక లక్షణాలు",
            "Physical properties": "భౌతిక లక్షణాలు", "Magnetic properties": "అయస్కాంత లక్షణాలు", "Electrical properties": "విద్యుత్ లక్షణాలు",
            "Density": "సాంద్రత", "Family": "కుటుంబం", "Indian designation": "భారతీయ పేరు", "International equivalents / synonyms": "అంతర్జాతీయ సమాన పేర్లు / పర్యాయపదాలు",
            "Quantity": "పరిమాణం", "Price per kg": "కిలోకు ధర", "Weight unit": "బరువు ప్రమాణం", "Calculate weight": "బరువును లెక్కించండి",
            "Estimated weight": "అంచనా బరువు", "Weight per piece": "ఒక్కో ముక్క బరువు", "Total weight": "మొత్తం బరువు",
            "Share this calculation": "ఈ లెక్కను పంచుకోండి", "Copy link": "లింక్ కాపీ చేయండి", "Add item": "వస్తువును జోడించండి",
            "Clear saved job": "సేవ్ చేసిన పనిని తొలగించండి", "Print job sheet": "పని పత్రాన్ని ముద్రించండి", "Download CSV": "CSV డౌన్‌లోడ్ చేయండి",
            "Sample workbook preview": "నమూనా వర్క్‌బుక్ ప్రివ్యూ", "Workbook format · demonstration only": "వర్క్‌బుక్ రూపం · ప్రదర్శన కోసం మాత్రమే",
            "Download sample workbook (.xlsx)": "నమూనా వర్క్‌బుక్‌ను డౌన్‌లోడ్ చేయండి (.xlsx)", "Workbook sheets": "వర్క్‌బుక్ షీట్లు",
            "Quote Summary": "ధరల సారాంశం", "Alloy Index": "మిశ్రమలోహ సూచిక", "Alloy Properties": "మిశ్రమలోహ లక్షణాలు",
            "Shape Types": "ఆకార రకాలు", "Pricing": "ధరలు", "Alloy / grade": "మిశ్రమలోహం / గ్రేడ్", "Density kg/m³": "సాంద్రత kg/m³",
            "Unit price per kg": "కిలోకు యూనిట్ ధర", "Currency": "కరెన్సీ", "Sample workbook only": "నమూనా వర్క్‌బుక్ మాత్రమే",
            "No live market prices": "ప్రస్తుత మార్కెట్ ధరలు లేవు", "Iron alloys": "ఇనుము మిశ్రమలోహాలు", "Copper alloys": "రాగి మిశ్రమలోహాలు",
            "Nickel alloys": "నికెల్ మిశ్రమలోహాలు", "Titanium alloys": "టైటానియం మిశ్రమలోహాలు", "Cobalt alloys": "కోబాల్ట్ మిశ్రమలోహాలు",
            "Aluminium alloys": "అల్యూమినియం మిశ్రమలోహాలు", "Round bar": "గుండ్రని దండు", "Square bar": "చతురస్ర దండు",
            "Flat bar": "చదునైన దండు", "Plate / sheet": "ప్లేట్ / షీట్", "Hex bar": "షట్కోణ దండు",
            "Round pipe / tube": "గుండ్రని పైపు / గొట్టం", "Approximate angle": "సుమారు కోణం",
            "Workbook format · demonstration only": "వర్క్‌బుక్ రూపం · ప్రదర్శన కోసం మాత్రమే",
            "Sample workbook preview": "నమూనా వర్క్‌బుక్ ప్రివ్యూ", "Preview the sample alloy workbook": "నమూనా మిశ్రమలోహ వర్క్‌బుక్‌ను చూడండి",
            "See the layout of a multi-sheet alloy and weight workbook. The quote summary is filterable and ready for you to build a PivotTable.": "బహుళ షీట్ల మిశ్రమలోహం, బరువు వర్క్‌బుక్ రూపాన్ని చూడండి. ధరల సారాంశాన్ని ఫిల్టర్ చేసి PivotTable రూపొందించవచ్చు.",
            "Sample workbook notice": "నమూనా వర్క్‌బుక్ గమనిక", "Sample workbook only.": "నమూనా వర్క్‌బుక్ మాత్రమే.",
            "This is a dummy format preview, not a paid download; no payment is collected.": "ఇది నమూనా రూపం మాత్రమే; చెల్లింపు డౌన్‌లోడ్ కాదు, ఎలాంటి చెల్లింపూ తీసుకోము.",
            "Download sample workbook (.xlsx)": "నమూనా వర్క్‌బుక్‌ను డౌన్‌లోడ్ చేయండి (.xlsx)", "Workbook sheets": "వర్క్‌బుక్ షీట్లు",
            "Filterable alloy-and-shape rows prepared for a user-created Excel PivotTable; prices are blank.": "వినియోగదారు Excel PivotTable సృష్టించేందుకు ఫిల్టర్ చేయగల మిశ్రమలోహం, ఆకార వరుసలు; ధరలు ఖాళీగా ఉన్నాయి.",
            "Supported shape names, formula identifiers, formulas, and dimension inputs.": "మద్దతు ఉన్న ఆకారాల పేర్లు, సూత్ర గుర్తింపులు, సూత్రాలు, కొలత ఇన్‌పుట్‌లు.",
            "Blank user-entered currency and unit-price fields; no live market prices are supplied.": "వినియోగదారు నమోదు చేసే కరెన్సీ, యూనిట్ ధర ఖాళీలు; ప్రస్తుత మార్కెట్ ధరలు అందించబడవు.",
            "Sheet": "షీట్", "Return to Dhatu home": "Dhatu హోమ్‌కు తిరిగి వెళ్లండి"
        },
        ur: {
            "Language": "زبان", "Select language": "زبان منتخب کریں", "Skip to content": "مرکزی مواد پر جائیں",
            "Main navigation": "مرکزی نیویگیشن", "Home": "صفحۂ اول", "Calculator": "کیلکولیٹر", "Alloy library": "دھاتی مرکبات کی فہرست",
            "Material data": "مواد کی معلومات", "Alloy sources": "مرکب دھات کے ماخذ", "Job sheet": "کام کی شیٹ", "Embed tools": "ایمبیڈ ٹولز",
            "More references": "مزید حوالہ جات", "Sourced material data": "حوالوں کے ساتھ مواد کی معلومات", "Density references": "کثافت کے حوالے",
            "Formula references": "فارمولے کے حوالے", "Alloy designation sources": "مرکب دھات کے ناموں کے ماخذ",
            "Engineering references · built for metalwork": "انجینئرنگ حوالہ جات · دھاتی کام کے لیے",
            "From raw metal to tested part.": "خام دھات سے آزمودہ پرزے تک۔",
            "Calculate a component": "پرزے کا وزن حساب کریں", "Explore alloy library": "مرکب دھاتوں کی فہرست دیکھیں",
            "Weight calculator": "وزن کیلکولیٹر", "Calculate a metal component": "دھاتی پرزے کا وزن حساب کریں",
            "Alloy family": "مرکب دھات کی قسم", "Choose an alloy family": "مرکب دھات کی قسم منتخب کریں",
            "Type of object": "شے کی قسم", "Choose an object type": "شے کی قسم منتخب کریں",
            "Alloy equivalents": "مرکب دھات کے مساوی نام", "Sourced reference data": "حوالہ جاتی معلومات",
            "Materials, densities & formulas": "مواد، کثافت اور فارمولے", "Composition": "ترکیب", "Mechanical properties": "مکینیکل خصوصیات",
            "Physical properties": "طبعی خصوصیات", "Magnetic properties": "مقناطیسی خصوصیات", "Electrical properties": "برقی خصوصیات",
            "Density": "کثافت", "Family": "قسم", "Indian designation": "بھارتی نام", "International equivalents / synonyms": "بین الاقوامی مساوی نام / مترادفات",
            "Quantity": "تعداد", "Price per kg": "فی کلو قیمت", "Weight unit": "وزن کی اکائی", "Calculate weight": "وزن حساب کریں",
            "Estimated weight": "تخمینی وزن", "Weight per piece": "فی ٹکڑا وزن", "Total weight": "کل وزن",
            "Share this calculation": "یہ حساب شیئر کریں", "Copy link": "لنک کاپی کریں", "Add item": "آئٹم شامل کریں",
            "Clear saved job": "محفوظ کام صاف کریں", "Print job sheet": "کام کی شیٹ پرنٹ کریں", "Download CSV": "CSV ڈاؤن لوڈ کریں",
            "Sample workbook preview": "نمونہ ورک بک کا پیش منظر", "Workbook format · demonstration only": "ورک بک کی شکل · صرف نمائش کے لیے",
            "Download sample workbook (.xlsx)": "نمونہ ورک بک ڈاؤن لوڈ کریں (.xlsx)", "Workbook sheets": "ورک بک کی شیٹس",
            "Quote Summary": "قیمت کا خلاصہ", "Alloy Index": "مرکب دھاتوں کی فہرست", "Alloy Properties": "مرکب دھات کی خصوصیات",
            "Shape Types": "شکلوں کی اقسام", "Pricing": "قیمتیں", "Alloy / grade": "مرکب دھات / گریڈ", "Density kg/m³": "کثافت kg/m³",
            "Unit price per kg": "فی کلو اکائی قیمت", "Currency": "کرنسی", "Sample workbook only": "صرف نمونہ ورک بک",
            "No live market prices": "مارکیٹ کی موجودہ قیمتیں نہیں", "Iron alloys": "لوہے کے مرکبات", "Copper alloys": "تانبے کے مرکبات",
            "Nickel alloys": "نکل کے مرکبات", "Titanium alloys": "ٹائٹینیم کے مرکبات", "Cobalt alloys": "کوبالٹ کے مرکبات",
            "Aluminium alloys": "ایلومینیم کے مرکبات", "Round bar": "گول سلاخ", "Square bar": "مربع سلاخ",
            "Flat bar": "چپٹی سلاخ", "Plate / sheet": "پلیٹ / شیٹ", "Hex bar": "مسدس سلاخ",
            "Round pipe / tube": "گول پائپ / ٹیوب", "Approximate angle": "تقریبی زاویہ",
            "Workbook format · demonstration only": "ورک بک کی شکل · صرف نمائش کے لیے",
            "Sample workbook preview": "نمونہ ورک بک کا پیش منظر", "Preview the sample alloy workbook": "نمونہ مرکب دھات کی ورک بک دیکھیں",
            "See the layout of a multi-sheet alloy and weight workbook. The quote summary is filterable and ready for you to build a PivotTable.": "کئی شیٹس والی مرکب دھات اور وزن کی ورک بک کی ترتیب دیکھیں۔ قیمت کا خلاصہ فلٹر کیا جا سکتا ہے اور PivotTable بنانے کے لیے تیار ہے۔",
            "Sample workbook notice": "نمونہ ورک بک کا نوٹس", "Sample workbook only.": "صرف نمونہ ورک بک۔",
            "This is a dummy format preview, not a paid download; no payment is collected.": "یہ صرف نمونے کی شکل کا پیش منظر ہے، بامعاوضہ ڈاؤن لوڈ نہیں؛ کوئی ادائیگی وصول نہیں کی جاتی۔",
            "Download sample workbook (.xlsx)": "نمونہ ورک بک ڈاؤن لوڈ کریں (.xlsx)", "Workbook sheets": "ورک بک کی شیٹس",
            "Filterable alloy-and-shape rows prepared for a user-created Excel PivotTable; prices are blank.": "صارف کے Excel PivotTable کے لیے فلٹر ہونے والی مرکب دھات اور شکل کی قطاریں؛ قیمتیں خالی ہیں۔",
            "Supported shape names, formula identifiers, formulas, and dimension inputs.": "موجود شکلوں کے نام، فارمولے کے شناختی نام، فارمولے اور پیمائش کے اندراجات۔",
            "Blank user-entered currency and unit-price fields; no live market prices are supplied.": "صارف کے درج کردہ کرنسی اور فی اکائی قیمت کے خانے خالی ہیں؛ موجودہ بازاری قیمتیں نہیں دی جاتیں۔",
            "Sheet": "شیٹ", "Return to Dhatu home": "Dhatu کے مرکزی صفحے پر واپس جائیں"
        },
        pa: {
            "Language": "ਭਾਸ਼ਾ", "Select language": "ਭਾਸ਼ਾ ਚੁਣੋ", "Skip to content": "ਮੁੱਖ ਸਮੱਗਰੀ ਵੱਲ ਜਾਓ",
            "Main navigation": "ਮੁੱਖ ਨੈਵੀਗੇਸ਼ਨ", "Home": "ਮੁੱਖ ਪੰਨਾ", "Calculator": "ਕੈਲਕੂਲੇਟਰ", "Alloy library": "ਮਿਸ਼ਰ ਧਾਤਾਂ ਦੀ ਸੂਚੀ",
            "Material data": "ਸਮੱਗਰੀ ਦੀ ਜਾਣਕਾਰੀ", "Alloy sources": "ਮਿਸ਼ਰ ਧਾਤ ਦੇ ਸਰੋਤ", "Job sheet": "ਕੰਮ ਦੀ ਸ਼ੀਟ", "Embed tools": "ਐਂਬੈਡ ਸਾਧਨ",
            "More references": "ਹੋਰ ਹਵਾਲੇ", "Sourced material data": "ਸਰੋਤਾਂ ਸਮੇਤ ਸਮੱਗਰੀ ਦੀ ਜਾਣਕਾਰੀ", "Density references": "ਘਣਤਾ ਦੇ ਹਵਾਲੇ",
            "Formula references": "ਫਾਰਮੂਲੇ ਦੇ ਹਵਾਲੇ", "Alloy designation sources": "ਮਿਸ਼ਰ ਧਾਤ ਦੇ ਨਾਂ ਦੇ ਸਰੋਤ",
            "Engineering references · built for metalwork": "ਇੰਜੀਨੀਅਰਿੰਗ ਹਵਾਲੇ · ਧਾਤ ਦੇ ਕੰਮ ਲਈ",
            "From raw metal to tested part.": "ਕੱਚੀ ਧਾਤ ਤੋਂ ਜਾਂਚੇ ਹੋਏ ਹਿੱਸੇ ਤੱਕ।",
            "Calculate a component": "ਹਿੱਸੇ ਦਾ ਭਾਰ ਕੱਢੋ", "Explore alloy library": "ਮਿਸ਼ਰ ਧਾਤਾਂ ਦੀ ਸੂਚੀ ਵੇਖੋ",
            "Weight calculator": "ਭਾਰ ਕੈਲਕੂਲੇਟਰ", "Calculate a metal component": "ਧਾਤ ਦੇ ਹਿੱਸੇ ਦਾ ਭਾਰ ਕੱਢੋ",
            "Alloy family": "ਮਿਸ਼ਰ ਧਾਤ ਦੀ ਕਿਸਮ", "Choose an alloy family": "ਮਿਸ਼ਰ ਧਾਤ ਦੀ ਕਿਸਮ ਚੁਣੋ",
            "Type of object": "ਵਸਤੂ ਦੀ ਕਿਸਮ", "Choose an object type": "ਵਸਤੂ ਦੀ ਕਿਸਮ ਚੁਣੋ",
            "Alloy equivalents": "ਮਿਸ਼ਰ ਧਾਤ ਦੇ ਬਰਾਬਰ ਨਾਂ", "Sourced reference data": "ਸਰੋਤ-ਅਧਾਰਿਤ ਹਵਾਲਾ ਜਾਣਕਾਰੀ",
            "Materials, densities & formulas": "ਸਮੱਗਰੀ, ਘਣਤਾ ਅਤੇ ਫਾਰਮੂਲੇ", "Composition": "ਬਣਤਰ", "Mechanical properties": "ਮਕੈਨੀਕੀ ਗੁਣ",
            "Physical properties": "ਭੌਤਿਕ ਗੁਣ", "Magnetic properties": "ਚੁੰਬਕੀ ਗੁਣ", "Electrical properties": "ਬਿਜਲਈ ਗੁਣ",
            "Density": "ਘਣਤਾ", "Family": "ਕਿਸਮ", "Indian designation": "ਭਾਰਤੀ ਨਾਂ", "International equivalents / synonyms": "ਅੰਤਰਰਾਸ਼ਟਰੀ ਬਰਾਬਰ ਨਾਂ / ਸਮਾਨਾਰਥਕ",
            "Quantity": "ਗਿਣਤੀ", "Price per kg": "ਪ੍ਰਤੀ ਕਿਲੋ ਕੀਮਤ", "Weight unit": "ਭਾਰ ਦੀ ਇਕਾਈ", "Calculate weight": "ਭਾਰ ਕੱਢੋ",
            "Estimated weight": "ਅੰਦਾਜ਼ਨ ਭਾਰ", "Weight per piece": "ਹਰ ਟੁਕੜੇ ਦਾ ਭਾਰ", "Total weight": "ਕੁੱਲ ਭਾਰ",
            "Share this calculation": "ਇਹ ਗਣਨਾ ਸਾਂਝੀ ਕਰੋ", "Copy link": "ਲਿੰਕ ਕਾਪੀ ਕਰੋ", "Add item": "ਚੀਜ਼ ਜੋੜੋ",
            "Clear saved job": "ਸੰਭਾਲਿਆ ਕੰਮ ਸਾਫ਼ ਕਰੋ", "Print job sheet": "ਕੰਮ ਦੀ ਸ਼ੀਟ ਛਾਪੋ", "Download CSV": "CSV ਡਾਊਨਲੋਡ ਕਰੋ",
            "Sample workbook preview": "ਨਮੂਨਾ ਵਰਕਬੁੱਕ ਝਲਕ", "Workbook format · demonstration only": "ਵਰਕਬੁੱਕ ਦਾ ਰੂਪ · ਸਿਰਫ਼ ਪ੍ਰਦਰਸ਼ਨ ਲਈ",
            "Download sample workbook (.xlsx)": "ਨਮੂਨਾ ਵਰਕਬੁੱਕ ਡਾਊਨਲੋਡ ਕਰੋ (.xlsx)", "Workbook sheets": "ਵਰਕਬੁੱਕ ਸ਼ੀਟਾਂ",
            "Quote Summary": "ਕੀਮਤ ਦਾ ਸਾਰ", "Alloy Index": "ਮਿਸ਼ਰ ਧਾਤ ਸੂਚੀ", "Alloy Properties": "ਮਿਸ਼ਰ ਧਾਤ ਦੇ ਗੁਣ",
            "Shape Types": "ਆਕਾਰ ਦੀਆਂ ਕਿਸਮਾਂ", "Pricing": "ਕੀਮਤਾਂ", "Alloy / grade": "ਮਿਸ਼ਰ ਧਾਤ / ਗ੍ਰੇਡ", "Density kg/m³": "ਘਣਤਾ kg/m³",
            "Unit price per kg": "ਪ੍ਰਤੀ ਕਿਲੋ ਇਕਾਈ ਕੀਮਤ", "Currency": "ਮੁਦਰਾ", "Sample workbook only": "ਸਿਰਫ਼ ਨਮੂਨਾ ਵਰਕਬੁੱਕ",
            "No live market prices": "ਮੌਜੂਦਾ ਬਾਜ਼ਾਰੀ ਕੀਮਤਾਂ ਨਹੀਂ", "Iron alloys": "ਲੋਹੇ ਦੇ ਮਿਸ਼ਰ ਧਾਤ", "Copper alloys": "ਤਾਂਬੇ ਦੇ ਮਿਸ਼ਰ ਧਾਤ",
            "Nickel alloys": "ਨਿਕਲ ਦੇ ਮਿਸ਼ਰ ਧਾਤ", "Titanium alloys": "ਟਾਈਟੇਨੀਅਮ ਦੇ ਮਿਸ਼ਰ ਧਾਤ", "Cobalt alloys": "ਕੋਬਾਲਟ ਦੇ ਮਿਸ਼ਰ ਧਾਤ",
            "Aluminium alloys": "ਐਲੂਮੀਨੀਅਮ ਦੇ ਮਿਸ਼ਰ ਧਾਤ", "Round bar": "ਗੋਲ ਡੰਡਾ", "Square bar": "ਵਰਗ ਡੰਡਾ",
            "Flat bar": "ਚਪਟਾ ਡੰਡਾ", "Plate / sheet": "ਪਲੇਟ / ਸ਼ੀਟ", "Hex bar": "ਛੇ-ਕੋਣਾ ਡੰਡਾ",
            "Round pipe / tube": "ਗੋਲ ਪਾਈਪ / ਟਿਊਬ", "Approximate angle": "ਲਗਭਗ ਕੋਣ",
            "Workbook format · demonstration only": "ਵਰਕਬੁੱਕ ਦਾ ਰੂਪ · ਸਿਰਫ਼ ਪ੍ਰਦਰਸ਼ਨ ਲਈ",
            "Sample workbook preview": "ਨਮੂਨਾ ਵਰਕਬੁੱਕ ਝਲਕ", "Preview the sample alloy workbook": "ਨਮੂਨਾ ਮਿਸ਼ਰ ਧਾਤ ਵਰਕਬੁੱਕ ਵੇਖੋ",
            "See the layout of a multi-sheet alloy and weight workbook. The quote summary is filterable and ready for you to build a PivotTable.": "ਕਈ ਸ਼ੀਟਾਂ ਵਾਲੀ ਮਿਸ਼ਰ ਧਾਤ ਅਤੇ ਭਾਰ ਵਰਕਬੁੱਕ ਦਾ ਰੂਪ ਵੇਖੋ। ਕੀਮਤ ਸਾਰਾਂਸ਼ ਫਿਲਟਰਯੋਗ ਹੈ ਅਤੇ PivotTable ਬਣਾਉਣ ਲਈ ਤਿਆਰ ਹੈ।",
            "Sample workbook notice": "ਨਮੂਨਾ ਵਰਕਬੁੱਕ ਬਾਰੇ ਸੂਚਨਾ", "Sample workbook only.": "ਸਿਰਫ਼ ਨਮੂਨਾ ਵਰਕਬੁੱਕ।",
            "This is a dummy format preview, not a paid download; no payment is collected.": "ਇਹ ਸਿਰਫ਼ ਨਮੂਨੇ ਦੇ ਰੂਪ ਦੀ ਝਲਕ ਹੈ, ਭੁਗਤਾਨ ਵਾਲਾ ਡਾਊਨਲੋਡ ਨਹੀਂ; ਕੋਈ ਭੁਗਤਾਨ ਨਹੀਂ ਲਿਆ ਜਾਂਦਾ।",
            "Download sample workbook (.xlsx)": "ਨਮੂਨਾ ਵਰਕਬੁੱਕ ਡਾਊਨਲੋਡ ਕਰੋ (.xlsx)", "Workbook sheets": "ਵਰਕਬੁੱਕ ਦੀਆਂ ਸ਼ੀਟਾਂ",
            "Filterable alloy-and-shape rows prepared for a user-created Excel PivotTable; prices are blank.": "ਵਰਤੋਂਕਾਰ ਦੀ Excel PivotTable ਲਈ ਫਿਲਟਰਯੋਗ ਮਿਸ਼ਰ ਧਾਤ ਅਤੇ ਆਕਾਰ ਦੀਆਂ ਕਤਾਰਾਂ; ਕੀਮਤਾਂ ਖਾਲੀ ਹਨ।",
            "Supported shape names, formula identifiers, formulas, and dimension inputs.": "ਸਹਾਇਕ ਆਕਾਰਾਂ ਦੇ ਨਾਂ, ਫਾਰਮੂਲਾ ਪਛਾਣ, ਫਾਰਮੂਲੇ ਅਤੇ ਮਾਪ ਇਨਪੁੱਟ।",
            "Blank user-entered currency and unit-price fields; no live market prices are supplied.": "ਵਰਤੋਂਕਾਰ ਵੱਲੋਂ ਭਰੀ ਜਾਣ ਵਾਲੀ ਮੁਦਰਾ ਅਤੇ ਇਕਾਈ-ਕੀਮਤ ਖਾਲੀ ਹੈ; ਮੌਜੂਦਾ ਬਾਜ਼ਾਰੀ ਕੀਮਤਾਂ ਨਹੀਂ ਦਿੱਤੀਆਂ ਜਾਂਦੀਆਂ।",
            "Sheet": "ਸ਼ੀਟ", "Return to Dhatu home": "Dhatu ਦੇ ਮੁੱਖ ਪੰਨੇ ਤੇ ਵਾਪਸ ਜਾਓ"
        }
    };

    const attributeNames = ["aria-label", "alt", "placeholder", "title"];
    const originalText = new WeakMap();
    const originalAttributes = new WeakMap();
    const storageKey = "dhatu-language";
    let activeLanguage = "en";

    function translate(key, parameters = {}) {
        const index = languageIndexes[activeLanguage] ?? 0;
        const value = messages[key]?.[index] || additionalMessages[activeLanguage]?.[key] || key;
        return value.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) =>
            Object.prototype.hasOwnProperty.call(parameters, name) ? String(parameters[name]) : match
        );
    }

    function localizedText(text) {
        const normalized = text.trim().replace(/\s+/g, " ");
        const translated = translate(normalized);
        if (translated === normalized) {
            return text;
        }
        const leading = text.match(/^\s*/)[0];
        const trailing = text.match(/\s*$/)[0];
        return `${leading}${translated}${trailing}`;
    }

    function translateDocument() {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let textNode;
        while ((textNode = walker.nextNode())) {
            const parent = textNode.parentElement;
            if (!parent || parent.closest("script, style, textarea, [data-i18n-ignore]")) {
                continue;
            }
            if (!originalText.has(textNode)) {
                originalText.set(textNode, textNode.nodeValue);
            }
            textNode.nodeValue = localizedText(originalText.get(textNode));
        }

        for (const element of document.body.querySelectorAll("*")) {
            if (element.hasAttribute("data-i18n-key")) {
                const parameters = {};
                try {
                    Object.assign(parameters, JSON.parse(element.dataset.i18nParams || "{}"));
                } catch (error) {
                    // Invalid optional translation parameters are ignored.
                }
                ["count", "families", "date", "family", "material", "status"].forEach((name) => {
                    const dataName = `i18n${name[0].toUpperCase()}${name.slice(1)}`;
                    if (element.dataset[dataName] !== undefined && parameters[name] === undefined) {
                        parameters[name] = element.dataset[dataName];
                    }
                });
                if (parameters.family) {
                    parameters.family = translate(parameters.family);
                }
                if (parameters.status) {
                    parameters.status = translate(parameters.status);
                }
                element.textContent = translate(element.dataset.i18nKey, parameters);
            }
            if (!originalAttributes.has(element)) {
                originalAttributes.set(element, {});
            }
            const savedAttributes = originalAttributes.get(element);
            for (const name of attributeNames) {
                if (!element.hasAttribute(name)) {
                    continue;
                }
                if (!(name in savedAttributes)) {
                    savedAttributes[name] = element.getAttribute(name);
                }
                element.setAttribute(name, localizedText(savedAttributes[name]));
            }
        }
    }

    function setTranslatedText(element, key, parameters = {}) {
        element.dataset.i18nKey = key;
        element.dataset.i18nParams = JSON.stringify(parameters);
        element.textContent = translate(key, parameters);
    }

    function setLanguage(language, persist = true) {
        activeLanguage = Object.prototype.hasOwnProperty.call(languageIndexes, language) ? language : "en";
        document.documentElement.lang = activeLanguage;
        document.querySelectorAll("[data-language-select]").forEach((select) => {
            select.value = activeLanguage;
        });
        translateDocument();

        if (persist) {
            try {
                window.localStorage.setItem(storageKey, activeLanguage);
            } catch (error) {
                // The selected language still works for this page when storage is unavailable.
            }
        }
        document.dispatchEvent(new CustomEvent("dhatu-languagechange", {
            detail: { language: activeLanguage },
        }));
    }

    window.dhatuTranslate = translate;
    window.dhatuSetText = setTranslatedText;
    window.dhatuLanguage = () => activeLanguage;

    let savedLanguage = "en";
    try {
        savedLanguage = window.localStorage.getItem(storageKey) || "en";
    } catch (error) {
        savedLanguage = "en";
    }
    setLanguage(savedLanguage, false);

    document.querySelectorAll("[data-language-select]").forEach((select) => {
        select.addEventListener("change", () => setLanguage(select.value));
    });
}());