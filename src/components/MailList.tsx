import { useMailStore, Email } from '@/store/mailStore';
import { formatDistanceToNow } from 'date-fns';
import styles from './MailClient.module.css';

export function MailList({ emails, isLoading }: { emails: Email[], isLoading: boolean }) {
  const { setSelectedEmail, searchQuery, setSearchQuery } = useMailStore();

  const filteredEmails = emails.filter(e => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    if (q.includes('is:unread')) return !e.isRead;
    return e.subject.toLowerCase().includes(q) || 
           e.from.toLowerCase().includes(q) || 
           e.snippet.toLowerCase().includes(q);
  });

  return (
    <div className={styles.mainContent}>
      <div className={styles.topBar}>
        <input 
          type="text" 
          placeholder="Search emails..." 
          className={styles.searchInput}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      
      <div className={styles.listContainer}>
        {isLoading ? (
          <div className={styles.loading}>Loading emails...</div>
        ) : filteredEmails.length === 0 ? (
          <div className={styles.empty}>No emails found.</div>
        ) : (
          filteredEmails.map(email => (
            <div 
              key={email.id} 
              className={`${styles.mailItem} ${!email.isRead ? styles.unread : ''}`}
              onClick={() => setSelectedEmail(email)}
            >
              <div className={styles.mailAvatar}>
                {email.from.charAt(0).toUpperCase()}
              </div>
              <div className={styles.mailItemContent}>
                <div className={styles.mailHeader}>
                  <span className={styles.mailFrom}>{email.from.replace(/<.*>/, '').trim()}</span>
                  <span className={styles.mailDate}>
                    {email.date ? formatDistanceToNow(new Date(email.date), { addSuffix: true }) : ''}
                  </span>
                </div>
                <div className={styles.mailSubject}>{email.subject || '(No Subject)'}</div>
                <div className={styles.mailSnippet}>{email.snippet}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
