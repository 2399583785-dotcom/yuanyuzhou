import React from 'react';

interface TabButtonProps {
  label: string;
  icon: React.ReactElement;
  isActive: boolean;
  onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, icon, isActive, onClick }) => {
  const baseClasses = "flex items-center gap-2 px-4 py-2 text-sm md:text-base font-semibold rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-pink-50 focus:ring-pink-400";
  const activeClasses = "bg-pink-500 text-white shadow-lg shadow-pink-500/30";
  const inactiveClasses = "bg-white/80 text-gray-600 hover:bg-pink-100 hover:text-pink-600";

  return (
    <button
      className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
      onClick={onClick}
    >
      {React.cloneElement(icon, { className: "w-5 h-5" })}
      <span>{label}</span>
    </button>
  );
};

export default TabButton;