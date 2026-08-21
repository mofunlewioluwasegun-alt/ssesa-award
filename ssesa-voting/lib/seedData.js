// Default ballot, seeded into the database the first time the app runs.
// After that, everything is edited from /admin and lives in Redis.

let n = 0;
const cat = (name, nominees) => ({ id: 'c' + n++, name, nominees });

export const seedData = [
  { group: "Personality & Talent Awards", categories: [
    cat("Entrepreneur of the Year", ["Mariam Abidoye","TIFE Fashion Home (Makinde Ayomide Alice)","Ibitomi Victor","Dutchman Gadgets","Olabode Habeeb (HBEE Tech Gadgets)"]),
    cat("Most Beautiful", ["Makinde Ayomide Alice","Badaru Adijatu Kuburat","Mercy Douglas","Hussain Oluwapelumi Victoria","Anyanwu Josephine Chisom","Iteoluwakinshi Omayoza Said"]),
    cat("Most Handsome", ["Obi Lifted Osowoaken","Olarenwaju Azeez","Adeniyi Adebola","Ibitomi Victor Oluwashina","Ibrahim Sulaiman","Owolabi Tunji"]),
    cat("Scholar of the Year", ["Iteoluwakinshi Omayoza Said","Giwa Ibrahim","Olusegun Stephanie (Big Tems)","Hamzat Olaide","Nwosah Nkiruka Fortune","Adeniyi Adebola"]),
    cat("Most Fashionable of the Year (Male)", ["Mercy Douglas","Olarenwaju Azeez","Amos","Agbedo Oluchukwu Cynthia","Anwankwo Diamond"]),
    cat("Most Fashionable of the Year (Female)", ["Mercy Douglas","Makinde Ayomide Alice","Iteoluwakinshi Omayoza Said","Aisha Oyewale","Agbedo Oluchukwu Cynthia","Okafor Favour"]),
    cat("Tech Whiz of the Year", ["Ibrahim Giwa","Idowu Josiah","Mercy Douglas","Ahonkhai Eseomo","Iteoluwakinshi Omayoza Said","Mofunlewi Oluwasegun Emmanuel"]),
  ]},
  { group: "Political & Influence Awards", categories: [
    cat("Political Conscious Male of the Year", ["Anih Joseph","Olanrewaju Azeez","Ibitomi Victor","Amusan Mayowa Ayomide","Adeniyi Adebola","Sowemimo Abdulrahman"]),
    cat("Political Conscious Female of the Year", ["Iteoluwakinshi Omayoza Said","Aisha Oyewale","Mohammed Islamiyat","Mercy Douglas","Karunwi Adekitan","Sarah Adebajo Omowunmi"]),
    cat("Most Influential Student of the Year (Year 1)", ["Agu Njideka Sophia","Badaru Adijatu Kuburat","Irokosu Rahman","Abdulrahman","Mercy Douglas"]),
    cat("Most Influential Student of the Year (Year 2)", ["Adebajo Sarah","Ahonkhai Eseomo","Adebanjo Serah","Nkiruka Fortune","MMI"]),
    cat("Most Influential Student of the Year (Year 3)", ["Iteoluwakinshi Omayoza Said","Oyewale Aisha Olawunmi","Giwa Ibrahim","Anih Joseph AJ","Olabode Habeeb"]),
    cat("Most Influential Student of the Year (Year 4)", ["Makinde Ayomide Alice","Olarenwaju Azeez","Ibitomi Victor","Sowemimo Abdulrahman","Lawal Benaiah Ayomide (Bundle)","Ebiesuwa Damilare"]),
  ]},
  { group: "Course Representative of the Year", categories: [
    cat("Course Representative of the Year (Year 1)", ["Adebayo Aliyat Olayinka","Ayeni Romoke","Romoke Adeniyi","Mercy Douglas"]),
    cat("Course Representative of the Year (Year 2)", ["Bello Rokeebat (Berom)","Adedigba Grace"]),
    cat("Course Representative of the Year (Year 3)", ["Ogunnaike Busayo Eniola","Adeniji Adebola","Temiloluwa Fasanya"]),
    cat("Course Representative of the Year (Year 4)", ["Olanrewaju Azeez","Oluwadamilare Ebiesuwa"]),
  ]},
  { group: "Class Standing Awards", categories: [
    cat("Fresher of the Year (Male)", ["Obi Lifted Osowoaken","Irokosu Rahman","Adebisi Toheed","Bolanle Ilyas"]),
    cat("Fresher of the Year (Female)", ["Mercy Douglas","Agu Njideka Sophia","Badaru Adijatu Kuburat","Adebayo Aliyat Olayinka"]),
    cat("Sophomore of the Year (Male)", ["Adeyinka","Nelly","Nelson","Lawal Qoyum"]),
    cat("Sophomore of the Year (Female)", ["Adedigba Grace","Ahonkhai Eseomo","Nwosah Nkiruka Fortune","Bello Rokeebat (Berom)","MMI","Mercy Douglas"]),
    cat("Penultimate Student of the Year (Male)", ["Adeniji Adebola","Ibrahim Giwa","Stewart","Ridwan"]),
    cat("Penultimate Student of the Year (Female)", ["Iteoluwakinshi Omayoza Said","Oyewale Aisha Olawunmi","Mariam Abidoye","Alo Oluwatoni Sandra","Opomulero-Shehu Fatiha Temitope","Mercy Douglas"]),
    cat("Finalist of the Year (Male)", ["Olanrewaju Azeez","Mofunlewi Oluwasegun Emmanuel","Ibitomi Victor","Olabode Habeeb","Lawal Benaiah Ayomide (Bundle)","Ebiesuwa Damilare"]),
    cat("Finalist of the Year (Female)", ["Makinde Ayomide Alice","Muhammed Islamiyat Feyisara","Valentina","Edu Kanyinsola Halimat"]),
  ]},
  { group: "Sports & Social Awards", categories: [
    cat("Sportsperson of the Year (Male)", ["Agu Njideka Sophia","Yusuf Qudus Temitope","Ibrahim","Daniel Ntekim Rex","Mercy Douglas","Pelumi"]),
    cat("Sportsperson of the Year (Female)", ["Idara","Agu Njideka Sophia","Zainab","Mary","Adebajo Sarah"]),
    cat("Socialist of the Year (Male)", ["Lawal Benaiah Ayomide","Obi Lifted Osowoaken","AJ Sportwear","Mercy Douglas"]),
    cat("Socialist of the Year (Female)", ["Makinde Ayomide Alice","Ahonkhai Emmanuella Eseomo","Agu Njideka Sophia","Aisha Oyewale","Sarah Adebajo Omowunmi","Iteoluwakinshi Omayoza Said"]),
  ]},
  { group: "Clique of the Year", categories: [
    cat("Clique of the Year (Year 1)", ["Iyanu, Sophia, Elizabeth, Deborah, Aziza and Grace","Yinka and friend","Olamide, Alice and Jadesola"]),
    cat("Clique of the Year (Year 2)", ["Enkay and Esseyy","Aliyah and family"]),
    cat("Clique of the Year (Year 3)", ["Aisha, Eni, Olaide, Chioma","Sandra and Ite","Mariam (Mify) and Munirah (Muncy)","Anih Joseph AJ, Idika, Drizzy"]),
    cat("Clique of the Year (Year 4)", ["Azeez Victor and Bundle","Keye, Tobee, Ifeoma and Favor","Olaide, Aisha, Eni and Omah"]),
  ]},
];
