'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HeartHandshake, Shield, FileText, LifeBuoy, Bot, Settings, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { HerShieldHubIcon } from './icons';

const navItems = [
  { href: '/', label: 'Dashboard', icon: Shield },
  { href: '/journal', label: 'Incident Journal', icon: FileText },
  { href: '/ai-agent', label: 'AI Safety Agent', icon: Bot },
  { href: '/safety-plan', label: 'My Safety Plan', icon: HeartHandshake },
  { href: '/resources', label: 'Resource Directory', icon: LifeBuoy },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function SidebarNav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navContent = (
    <nav className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <Link href="/" className="flex items-center gap-2">
          <HerShieldHubIcon className="w-8 h-8 text-primary" />
          <span className="text-xl font-bold font-headline text-primary">HerShieldHub</span>
        </Link>
      </div>
      <div className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setIsOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-accent/50',
              (pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href)))
                ? 'bg-accent/80 text-primary font-semibold'
                : ''
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        ))}
      </div>
      <div className="p-4 mt-auto border-t border-border">
         <p className="text-xs text-muted-foreground text-center">Your sanctuary for safety and support.</p>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Mobile Sidebar */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden',
          isOpen ? 'block' : 'hidden'
        )}
        onClick={() => setIsOpen(false)}
      ></div>
      <div
        className={cn(
          'fixed top-0 left-0 h-full w-64 bg-card border-r z-40 transform transition-transform duration-300 ease-in-out md:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {navContent}
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:block fixed top-0 left-0 h-full w-64 bg-card border-r">
        {navContent}
      </aside>
    </>
  );
}
