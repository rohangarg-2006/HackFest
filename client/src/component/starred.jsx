import MailboxView from "./MailboxView";

function Starred() {
  return <MailboxView endpoint="/fetchstarred" title="Starred" accentClass="from-yellow-400 to-amber-500" />;
}

export default Starred;
