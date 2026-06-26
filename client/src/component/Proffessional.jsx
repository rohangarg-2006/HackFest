import MailboxView from "./MailboxView";

function Professional() {
  return <MailboxView endpoint="/fetchprof" title="Professional" accentClass="from-violet-500 to-fuchsia-500" />;
}

export default Professional;
