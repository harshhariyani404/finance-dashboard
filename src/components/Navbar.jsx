import React, { useEffect, useState, useRef } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { Moon, Sun, ShieldAlert, User, ChevronDown } from 'lucide-react';

const Navbar = () => {
    const { role, setRole, darkMode, toggleDarkMode } = useFinanceStore();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Handle closing dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Handle global dark mode class
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    return (
        <header className="h-16 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_80%,transparent)] backdrop-blur-md sticky top-0 z-50 px-4 sm:px-6 flex items-center justify-between">
            <div className="flex items-center gap-4 md:hidden">
                <h1 className="text-xl font-bold text-primary">Finance</h1>
            </div>
            <div className="hidden md:block"></div>

            <div className="flex items-center gap-4">
                
                {/* Custom Role Switcher Dropdown */}
                <div className="relative" ref={dropdownRef}>
                    <button 
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center gap-2 bg-[var(--surface)] hover:bg-[color-mix(in_srgb,var(--surface)_80%,var(--border))] px-3 py-1.5 rounded-full border border-[var(--border)] transition-all duration-200 shadow-sm"
                    >
                        {role === 'ADMIN' ? <ShieldAlert className="w-4 h-4 text-danger" /> : <User className="w-4 h-4 text-[var(--text-muted)]" />}
                        <span className="text-sm font-medium text-[var(--text)]">
                            {role === 'ADMIN' ? 'Admin' : 'Viewer'}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-36 bg-[var(--surface)] rounded-xl border border-[var(--border)] shadow-lg overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200 origin-top-right">
                            <button 
                                onClick={() => { setRole('VIEWER'); setIsDropdownOpen(false); }}
                                className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors ${role === 'VIEWER' ? 'bg-primary/10 text-primary font-medium' : 'text-[var(--text)] hover:bg-[var(--background)]'}`}
                            >
                                <User className={`w-4 h-4 ${role === 'VIEWER' ? 'text-primary' : 'text-[var(--text-muted)]'}`} />
                                Viewer
                            </button>
                            <button 
                                onClick={() => { setRole('ADMIN'); setIsDropdownOpen(false); }}
                                className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors border-t border-[var(--border)] ${role === 'ADMIN' ? 'bg-danger/10 text-danger font-medium' : 'text-[var(--text)] hover:bg-[var(--background)]'}`}
                            >
                                <ShieldAlert className={`w-4 h-4 ${role === 'ADMIN' ? 'text-danger' : 'text-danger/60'}`} />
                                Admin
                            </button>
                        </div>
                    )}
                </div>

                {/* Theme Toggle */}
                <button 
                    onClick={toggleDarkMode}
                    className="p-2 rounded-full hover:bg-[var(--background)] transition-colors"
                    aria-label="Toggle Dark Mode"
                >
                    {darkMode ? <Sun className="w-5 h-5 text-[var(--text)]" /> : <Moon className="w-5 h-5 text-[var(--text)]" />}
                </button>
            </div>
        </header>
    );
};

export default Navbar;
