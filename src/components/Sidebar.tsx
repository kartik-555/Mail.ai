"use client";

import { useMailStore } from '@/store/mailStore';
import { FiInbox, FiSend, FiEdit, FiLogOut } from 'react-icons/fi';
import { signOut } from 'next-auth/react';
import styles from './MailClient.module.css';

export function Sidebar() {
  const { currentView, setCurrentView } = useMailStore();

  return (
    <div className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}></div>
        Mail.ai
      </div>

      <button 
        className={`${styles.composeBtn} ${currentView === 'compose' ? styles.active : ''}`}
        onClick={() => setCurrentView('compose')}
      >
        <FiEdit /> Compose
      </button>

      <nav className={styles.nav}>
        <button 
          className={`${styles.navItem} ${currentView === 'inbox' ? styles.active : ''}`}
          onClick={() => setCurrentView('inbox')}
        >
          <FiInbox /> Inbox
        </button>
        <button 
          className={`${styles.navItem} ${currentView === 'sent' ? styles.active : ''}`}
          onClick={() => setCurrentView('sent')}
        >
          <FiSend /> Sent
        </button>
      </nav>

      <button 
        className={styles.logoutBtn}
        onClick={() => signOut()}
      >
        <FiLogOut /> Log Out
      </button>
    </div>
  );
}

