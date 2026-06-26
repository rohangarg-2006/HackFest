import MailboxView from "./MailboxView";

function Drafts() {
  return <MailboxView endpoint="/fetchdraft" title="Drafts" accentClass="from-amber-500 to-orange-500" />;
}

export default Drafts;
