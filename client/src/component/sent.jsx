import MailboxView from "./MailboxView";

function Sent() {
  return <MailboxView endpoint="/fetchsent" title="Sent" accentClass="from-indigo-500 to-sky-500" />;
}

export default Sent;
