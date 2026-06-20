"use client";

import { useEffect, useState } from 'react';
import { useMailStore } from '@/store/mailStore';
import { Sidebar } from './Sidebar';
import { MailList } from './MailList';
import { MailDetail } from './MailDetail';
import { ComposeView } from './ComposeView';
import { AIAssistant } from './AIAssistant';
import styles from './MailClient.module.css';

export function MailClient() {
  const { currentView, setEmails } = useMailStore();
  const emails = useMailStore(state => state.emails);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEmails = async () => {
    try {
      const res = await fetch('/api/mail/list?maxResults=30');
      if (res.ok) {
        const data = await res.json();
        if (data.emails) {
          setEmails(data.emails);
        }
      }
    } catch (e) {
      console.error('Failed to fetch emails', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
    // Short-polling for real-time sync (every 10 seconds)
    const interval = setInterval(fetchEmails, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.appContainer}>
      <Sidebar />
      <main className={styles.mainArea}>
        {(currentView === 'inbox' || currentView === 'sent') && (
          <MailList emails={emails} isLoading={isLoading} />
        )}
        {currentView === 'emailDetail' && <MailDetail />}
        {currentView === 'compose' && <ComposeView />}
      </main>
      <AIAssistant />
    </div>
  );
}
