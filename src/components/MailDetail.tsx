import { useEffect, useState } from 'react';
import { useMailStore, Email } from '@/store/mailStore';
import { FiArrowLeft, FiCornerUpLeft } from 'react-icons/fi';
import { format } from 'date-fns';
import styles from './MailClient.module.css';

export function MailDetail() {
  const { selectedEmail, setSelectedEmail, setCurrentView, updateComposeState } = useMailStore();
  const [fullEmail, setFullEmail] = useState<Email | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (selectedEmail) {
      setIsLoading(true);
      fetch(`/api/mail/detail?id=${selectedEmail.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.email) {
            setFullEmail(data.email);
          }
          setIsLoading(false);
        })
        .catch(() => setIsLoading(false));
    }
  }, [selectedEmail]);

  if (!selectedEmail) return null;

  const handleReply = () => {
    let replyTo = fullEmail?.from || selectedEmail.from;
    // Extract actual email address from "Name <email@domain.com>" format
    const match = replyTo.match(/<(.+)>/);
    if (match) replyTo = match[1];

    updateComposeState({
      to: replyTo,
      subject: `Re: ${selectedEmail.subject.replace(/^Re:\s*/i, '')}`,
      body: `\n\nOn ${selectedEmail.date}, ${selectedEmail.from} wrote:\n> ${selectedEmail.snippet}`
    });
    setCurrentView('compose');
  };

  return (
    <div className={styles.mainContent}>
      <div className={styles.topBar}>
        <button className={styles.iconBtn} onClick={() => setSelectedEmail(null)}>
          <FiArrowLeft /> Back
        </button>
        <button className={styles.iconBtn} onClick={handleReply}>
          <FiCornerUpLeft /> Reply
        </button>
      </div>
      
      <div className={styles.detailContainer}>
        {isLoading ? (
          <div className={styles.loading}>Loading content...</div>
        ) : (
          <>
            <h1 className={styles.detailSubject}>{fullEmail?.subject || selectedEmail.subject}</h1>
            <div className={styles.detailHeader}>
              <div className={styles.mailAvatar}>
                {(fullEmail?.from || selectedEmail.from).charAt(0).toUpperCase()}
              </div>
              <div>
                <div className={styles.detailFrom}>{fullEmail?.from || selectedEmail.from}</div>
                <div className={styles.detailTo}>to {fullEmail?.to || selectedEmail.to}</div>
              </div>
              <div className={styles.detailDate}>
                {selectedEmail.date ? format(new Date(selectedEmail.date), 'MMM d, yyyy, h:mm a') : ''}
              </div>
            </div>
            <div className={styles.detailBody}>
              {fullEmail?.body ? (
                <div dangerouslySetInnerHTML={{ __html: fullEmail.body }} />
              ) : (
                <div className={styles.empty}>Message body empty.</div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
