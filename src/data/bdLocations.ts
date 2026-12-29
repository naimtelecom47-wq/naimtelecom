export interface DivisionEntry {
  name: string;
  districts: {
    name: string;
    upazilas: string[];
  }[];
}

export const BD_DIVISIONS: DivisionEntry[] = [
  {
    name: 'Dhaka',
    districts: [
      {
        name: 'Dhaka',
        upazilas: ['Dhanmondi', 'Gulshan', 'Mirpur', 'Uttara', 'Mohammadpur', 'Motijheel', 'Banani', 'Badda', 'Savar', 'Keraniganj'],
      },
      { name: 'Gazipur', upazilas: ['Gazipur Sadar', 'Tongi', 'Kaliakair', 'Sreepur', 'Kapasia'] },
      { name: 'Narayanganj', upazilas: ['Narayanganj Sadar', 'Fatullah', 'Siddhirganj', 'Rupganj', 'Sonargaon'] },
      { name: 'Tangail', upazilas: ['Tangail Sadar', 'Mirzapur', 'Madhupur', 'Kalihati'] },
      { name: 'Faridpur', upazilas: ['Faridpur Sadar', 'Boalmari', 'Bhanga', 'Nagarkanda'] },
    ],
  },
  {
    name: 'Chattogram',
    districts: [
      { name: 'Chattogram', upazilas: ['Kotwali', 'Panchlaish', 'Agrabad', 'Nasirabad', 'Halishahar', 'Sitakunda', 'Patiya'] },
      { name: "Cox's Bazar", upazilas: ["Cox's Bazar Sadar", 'Chakaria', 'Teknaf', 'Ramu', 'Ukhiya'] },
      { name: 'Cumilla', upazilas: ['Cumilla Sadar', 'Daudkandi', 'Chandina', 'Laksam'] },
      { name: 'Feni', upazilas: ['Feni Sadar', 'Daganbhuiyan', 'Chhagalnaiya', 'Sonagazi'] },
    ],
  },
  {
    name: 'Rajshahi',
    districts: [
      { name: 'Rajshahi', upazilas: ['Boalia', 'Rajpara', 'Motihar', 'Paba', 'Godagari'] },
      { name: 'Bogura', upazilas: ['Bogura Sadar', 'Sherpur', 'Shajahanpur', 'Sariakandi'] },
      { name: 'Pabna', upazilas: ['Pabna Sadar', 'Ishwardi', 'Bera', 'Sujanagar'] },
    ],
  },
  {
    name: 'Khulna',
    districts: [
      { name: 'Khulna', upazilas: ['Khulna Sadar', 'Sonadanga', 'Khalishpur', 'Daulatpur', 'Dumuria'] },
      { name: 'Jashore', upazilas: ['Jashore Sadar', 'Benapole', 'Jhikargachha', 'Monirampur'] },
      { name: 'Kushtia', upazilas: ['Kushtia Sadar', 'Kumarkhali', 'Bheramara'] },
    ],
  },
  {
    name: 'Sylhet',
    districts: [
      { name: 'Sylhet', upazilas: ['Sylhet Sadar', 'Zindabazar', 'Amberkhana', 'Beanibazar', 'Golapganj'] },
      { name: 'Moulvibazar', upazilas: ['Moulvibazar Sadar', 'Sreemangal', 'Kulaura'] },
      { name: 'Habiganj', upazilas: ['Habiganj Sadar', 'Bahubal', 'Madhabpur'] },
    ],
  },
  {
    name: 'Barishal',
    districts: [
      { name: 'Barishal', upazilas: ['Barishal Sadar', 'Bakerganj', 'Babuganj', 'Wazirpur'] },
      { name: 'Patuakhali', upazilas: ['Patuakhali Sadar', 'Kalapara', 'Bauphal'] },
    ],
  },
  {
    name: 'Rangpur',
    districts: [
      { name: 'Rangpur', upazilas: ['Rangpur Sadar', 'Mithapukur', 'Pirganj', 'Badarganj'] },
      { name: 'Dinajpur', upazilas: ['Dinajpur Sadar', 'Birganj', 'Parbatipur'] },
    ],
  },
  {
    name: 'Mymensingh',
    districts: [
      { name: 'Mymensingh', upazilas: ['Mymensingh Sadar', 'Trishal', 'Valuka', 'Muktagachha'] },
      { name: 'Jamalpur', upazilas: ['Jamalpur Sadar', 'Sarishabari', 'Melandaha'] },
    ],
  },
];
