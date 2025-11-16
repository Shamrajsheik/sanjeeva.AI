import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      welcome: 'Welcome to sanjeeva.AI',
      login: 'Login',
      register: 'Register',
      dashboard: 'Dashboard',
      appointments: 'Appointments',
      healthRecords: 'Health Records',
      aiDiagnosis: 'AI Diagnosis',
      pharmacy: 'Pharmacy',
      emergency: 'Emergency',
      logout: 'Logout',
      home: 'Home',
      about: 'About',
      contact: 'Contact',
      doctors: 'Doctors',
      profile: 'Profile',
      settings: 'Settings',
    },
  },
  es: {
    translation: {
      welcome: 'Bienvenido a sanjeeva.AI',
      login: 'Iniciar sesión',
      register: 'Registrarse',
      dashboard: 'Panel',
      appointments: 'Citas',
      healthRecords: 'Registros de Salud',
      aiDiagnosis: 'Diagnóstico IA',
      pharmacy: 'Farmacia',
      emergency: 'Emergencia',
      logout: 'Cerrar sesión',
      home: 'Inicio',
      about: 'Acerca de',
      contact: 'Contacto',
      doctors: 'Doctores',
      profile: 'Perfil',
      settings: 'Configuración',
    },
  },
  fr: {
    translation: {
      welcome: 'Bienvenue à sanjeeva.AI',
      login: 'Connexion',
      register: "S'inscrire",
      dashboard: 'Tableau de bord',
      appointments: 'Rendez-vous',
      healthRecords: 'Dossiers de santé',
      aiDiagnosis: 'Diagnostic IA',
      pharmacy: 'Pharmacie',
      emergency: 'Urgence',
      logout: 'Déconnexion',
      home: 'Accueil',
      about: 'À propos',
      contact: 'Contact',
      doctors: 'Médecins',
      profile: 'Profil',
      settings: 'Paramètres',
    },
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;



