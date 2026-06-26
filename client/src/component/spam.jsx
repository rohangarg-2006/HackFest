import MailboxView from "./MailboxView";

function Spam() {
  return <MailboxView endpoint="/fetchspam" title="Spam" accentClass="from-rose-500 to-orange-500" />;
}

export default Spam;
