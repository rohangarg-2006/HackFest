import MailboxView from "./MailboxView";

function Personal() {
  return <MailboxView endpoint="/fetchpersonal" title="Personal" accentClass="from-emerald-500 to-teal-500" />;
}

export default Personal;
