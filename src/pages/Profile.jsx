import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import TopNav from '../components/TopNav';

const Profile = () => {
  const { currentUser, userProfile } = useAuth();

  return (
    <div className="min-h-screen bg-dark-bg">
      <Sidebar />
      <TopNav />
      
      <div className="ml-64 pt-28 p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2 text-white">
            Profile Settings
          </h1>
          <p className="text-lg text-gray-400">
            Manage your account and preferences
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="backdrop-blur-xl rounded-2xl p-8 border shadow-xl bg-dark-card/60 border-dark-border"
        >
          <div className="space-y-6">
            <ProfileItem 
              label="Email"
              value={currentUser?.email || 'Not available'}
            />
            <ProfileItem 
              label="Onboarding Status"
              value={userProfile?.onboardingComplete ? 'Completed' : 'Pending'}
            />
            {userProfile?.onboarding && (
              <>
                <ProfileItem 
                  label="Sleep Duration"
                  value={`${userProfile.onboarding.sleepDuration} hours`}
                />
                <ProfileItem 
                  label="Profession"
                  value={userProfile.onboarding.profession || 'Not specified'}
                />
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const ProfileItem = ({ label, value }) => (
  <div className="p-4 rounded-xl border bg-dark-bg/50 border-dark-border">
    <p className="text-sm text-gray-400">
      {label}
    </p>
    <p className="font-medium text-white mt-1">
      {value}
    </p>
  </div>
);

export default Profile;
