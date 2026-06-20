import { useMailStore } from '@/store/mailStore';
import { useState } from 'react';
import { FiSend, FiTrash2 } from 'react-icons/fi';
import styles from './MailClient.module.css';

export function ComposeView() {
  const { composeState, updateComposeState, resetComposeState, setCurrentView } = useMailStore();
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    setIsSending(true);
    try {
      const res = await fetch('/api/mail/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(composeState),
      });
      if (res.ok) {
        resetComposeState();
        setCurrentView('inbox');
      } else {
        alert('Failed to send email.');
      }
    } catch (e) {
      console.error(e);
      alert('Error sending email.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className={styles.mainContent}>
      <div className={styles.topBar}>
        <h2>New Message</h2>
      </div>
      
      <div className={styles.composeContainer}>
        <div className={styles.composeField}>
          <label>To:</label>
          <input 
            type="email" 
            value={composeState.to}
            onChange={(e) => updateComposeState({ to: e.target.value })}
            placeholder="recipient@example.com"
          />
        </div>
        <div className={styles.composeField}>
          <label>Subject:</label>
          <input 
            type="text" 
            value={composeState.subject}
            onChange={(e) => updateComposeState({ subject: e.target.value })}
            placeholder="Subject"
          />
        </div>
        <div className={styles.composeBodyField}>
          <textarea 
            value={composeState.body}
            onChange={(e) => updateComposeState({ body: e.target.value })}
            placeholder="Write your message here..."
          />
        </div>
        <div className={styles.composeActions}>
          <button className={styles.discardBtn} onClick={() => { resetComposeState(); setCurrentView('inbox'); }}>
            <FiTrash2 /> Discard
          </button>
          <button 
            className={styles.sendMailBtn} 
            onClick={handleSend}
            disabled={!composeState.to || isSending}
          >
            {isSending ? 'Sending...' : <><FiSend /> Send</>}
          </button>
        </div>
      </div>
    </div>
  );
}
