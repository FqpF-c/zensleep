import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const OnboardingForm = () => {
  const { isDark } = useTheme();
  const { currentUser, fetchUserProfile } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    bedtime: '22:00',
    sleepDuration: '7',
    hasFixedSchedule: true,
    energyDrinks: [],
    customDrink: '',
    profession: '',
    customProfession: '',
    medicalConditions: ''
  });

  const energyDrinkOptions = ['Coffee', 'Tea', 'Red Bull', 'Monster', 'None', 'Other'];
  const professionOptions = ['Student', 'Working Professional', 'Shift Worker', 'Retired', 'Other'];

  const handleEnergyDrinkToggle = (drink) => {
    setFormData(prev => {
      const isSelected = prev.energyDrinks.includes(drink);
      if (isSelected) {
        return { ...prev, energyDrinks: prev.energyDrinks.filter(d => d !== drink) };
      } else {
        return { ...prev, energyDrinks: [...prev.energyDrinks, drink] };
      }
    });
  };

  const handleSubmit = async () => {
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        onboarding: formData,
        onboardingComplete: true
      });
      await fetchUserProfile(currentUser.uid);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving onboarding data:', error);
    }
  };

  const questions = [
    {
      title: 'Sleep Schedule',
      subtitle: 'When do you usually sleep and for how long?',
      content: (
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              I have a fixed sleep schedule
            </label>
            <button
              onClick={() => setFormData(prev => ({ ...prev, hasFixedSchedule: !prev.hasFixedSchedule }))}
              className={`
                relative w-12 h-6 rounded-full transition-colors
                ${formData.hasFixedSchedule 
                  ? 'bg-accent-teal' 
                  : isDark ? 'bg-gray-600' : 'bg-gray-300'
                }
              `}
            >
              <motion.div
                animate={{ x: formData.hasFixedSchedule ? 24 : 2 }}
                className="absolute top-1 w-4 h-4 bg-white rounded-full"
              />
            </button>
          </div>

          {formData.hasFixedSchedule && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4"
            >
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Usual Bedtime
                </label>
                <input
                  type="time"
                  value={formData.bedtime}
                  onChange={(e) => setFormData(prev => ({ ...prev, bedtime: e.target.value }))}
                  className={`
                    w-full px-4 py-3 rounded-xl border backdrop-blur-sm
                    ${isDark 
                      ? 'bg-dark-bg/50 border-dark-border text-white' 
                      : 'bg-white/50 border-light-border text-gray-900'
                    }
                  `}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Sleep Duration (hours)
                </label>
                <select
                  value={formData.sleepDuration}
                  onChange={(e) => setFormData(prev => ({ ...prev, sleepDuration: e.target.value }))}
                  className={`
                    w-full px-4 py-3 rounded-xl border backdrop-blur-sm
                    ${isDark 
                      ? 'bg-dark-bg/50 border-dark-border text-white' 
                      : 'bg-white/50 border-light-border text-gray-900'
                    }
                  `}
                >
                  {[4, 5, 6, 7, 8, 9, 10].map(hours => (
                    <option key={hours} value={hours}>{hours} hours</option>
                  ))}
                </select>
              </div>
            </motion.div>
          )}
        </div>
      )
    },
    {
      title: 'Energy Drink Intake',
      subtitle: 'Do you drink coffee or any energy drinks?',
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {energyDrinkOptions.map(drink => (
              <motion.button
                key={drink}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleEnergyDrinkToggle(drink)}
                className={`
                  px-4 py-3 rounded-xl border transition-all font-medium
                  ${formData.energyDrinks.includes(drink)
                    ? isDark
                      ? 'bg-accent-teal/20 border-accent-teal text-accent-teal'
                      : 'bg-accent-blue/20 border-accent-blue text-accent-blue'
                    : isDark
                      ? 'bg-dark-bg/50 border-dark-border text-gray-400 hover:border-accent-teal/50'
                      : 'bg-white/50 border-light-border text-gray-600 hover:border-accent-blue/50'
                  }
                `}
              >
                {drink}
              </motion.button>
            ))}
          </div>

          {formData.energyDrinks.includes('Other') && (
            <motion.input
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              type="text"
              placeholder="Specify your drink..."
              value={formData.customDrink}
              onChange={(e) => setFormData(prev => ({ ...prev, customDrink: e.target.value }))}
              className={`
                w-full px-4 py-3 rounded-xl border backdrop-blur-sm
                ${isDark 
                  ? 'bg-dark-bg/50 border-dark-border text-white placeholder-gray-500' 
                  : 'bg-white/50 border-light-border text-gray-900 placeholder-gray-400'
                }
              `}
            />
          )}
        </div>
      )
    },
    {
      title: 'Profession',
      subtitle: 'What best describes your current profession?',
      content: (
        <div className="space-y-4">
          <select
            value={formData.profession}
            onChange={(e) => setFormData(prev => ({ ...prev, profession: e.target.value }))}
            className={`
              w-full px-4 py-3 rounded-xl border backdrop-blur-sm
              ${isDark 
                ? 'bg-dark-bg/50 border-dark-border text-white' 
                : 'bg-white/50 border-light-border text-gray-900'
              }
            `}
          >
            <option value="">Select your profession</option>
            {professionOptions.map(prof => (
              <option key={prof} value={prof}>{prof}</option>
            ))}
          </select>

          {formData.profession === 'Other' && (
            <motion.input
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              type="text"
              placeholder="Specify your profession..."
              value={formData.customProfession}
              onChange={(e) => setFormData(prev => ({ ...prev, customProfession: e.target.value }))}
              className={`
                w-full px-4 py-3 rounded-xl border backdrop-blur-sm
                ${isDark 
                  ? 'bg-dark-bg/50 border-dark-border text-white placeholder-gray-500' 
                  : 'bg-white/50 border-light-border text-gray-900 placeholder-gray-400'
                }
              `}
            />
          )}
        </div>
      )
    },
    {
      title: 'Medical Conditions',
      subtitle: 'Any relevant medical conditions? (Optional)',
      content: (
        <textarea
          value={formData.medicalConditions}
          onChange={(e) => setFormData(prev => ({ ...prev, medicalConditions: e.target.value }))}
          placeholder="Share any medical conditions that might affect your sleep..."
          rows={6}
          className={`
            w-full px-4 py-3 rounded-xl border backdrop-blur-sm resize-none
            ${isDark 
              ? 'bg-dark-bg/50 border-dark-border text-white placeholder-gray-500' 
              : 'bg-white/50 border-light-border text-gray-900 placeholder-gray-400'
            }
          `}
        />
      )
    }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`
          w-full max-w-2xl backdrop-blur-2xl rounded-3xl p-10 border z-10
          ${isDark 
            ? 'bg-gradient-to-br from-dark-card/90 to-dark-cardLight/70 border-dark-borderLight shadow-glass' 
            : 'bg-gradient-to-br from-light-card/95 to-light-cardLight/80 border-light-border shadow-glass-light'
          }
        `}
      >
        <div className="mb-10">
          <div className="flex justify-between items-center mb-3">
            <motion.span 
              key={currentStep}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}
            >
              Step {currentStep + 1} of {questions.length}
            </motion.span>
            <motion.span 
              key={`progress-${currentStep}`}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className={`text-sm font-bold px-3 py-1 rounded-full ${isDark ? 'bg-accent-teal/20 text-accent-teal' : 'bg-accent-blue/20 text-accent-blue'}`}
            >
              {Math.round(((currentStep + 1) / questions.length) * 100)}%
            </motion.span>
          </div>
          <div className={`h-3 rounded-full overflow-hidden backdrop-blur-xl ${isDark ? 'bg-dark-bg/50' : 'bg-gray-200/50'}`}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className={`h-full rounded-full ${isDark ? 'bg-gradient-to-r from-accent-teal to-accent-blue' : 'bg-gradient-to-r from-accent-blue to-accent-purple'}`}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className={`
              text-3xl font-bold mb-3 tracking-tight
              ${isDark ? 'text-white' : 'text-gray-900'}
            `}>
              {questions[currentStep].title}
            </h2>
            <p className={`mb-8 text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {questions[currentStep].subtitle}
            </p>

            {questions[currentStep].content}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between mt-10 gap-4">
          {currentStep > 0 && (
            <motion.button
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.05, x: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentStep(prev => prev - 1)}
              className={`
                px-8 py-4 rounded-xl font-semibold transition-all backdrop-blur-xl border
                ${isDark 
                  ? 'bg-dark-bg/50 border-dark-borderLight text-gray-300 hover:border-accent-teal/50' 
                  : 'bg-white/50 border-light-border text-gray-700 hover:border-accent-blue/50'
                }
              `}
            >
              ← Previous
            </motion.button>
          )}

          <motion.button
            whileHover={{ scale: 1.05, x: 2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (currentStep === questions.length - 1) {
                handleSubmit();
              } else {
                setCurrentStep(prev => prev + 1);
              }
            }}
            className={`
              ml-auto px-8 py-4 rounded-xl font-semibold transition-all relative overflow-hidden
              ${isDark 
                ? 'bg-gradient-to-r from-accent-teal to-accent-blue hover:shadow-glow-teal text-white' 
                : 'bg-gradient-to-r from-accent-blue to-accent-purple hover:shadow-glow-blue text-white'
              }
            `}
          >
            <span className="relative z-10">
              {currentStep === questions.length - 1 ? 'Complete ✓' : 'Continue →'}
            </span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default OnboardingForm;
