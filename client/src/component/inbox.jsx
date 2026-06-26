import MailboxView from "./MailboxView";

function Inbox() {
  return <MailboxView endpoint="/fetchinbox" title="Inbox" accentClass="from-cyan-500 to-blue-500" />;
}

export default Inbox;
