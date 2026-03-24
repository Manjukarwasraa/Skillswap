import { Link } from 'react-router-dom';

export default function SessionCard(props) {
  var session = props.session;

  var statusClass = 'bg-gray-100 text-gray-600';
  if (session.status === 'open') statusClass = 'bg-green-100 text-green-700';
  if (session.status === 'booked') statusClass = 'bg-yellow-100 text-yellow-700';
  if (session.status === 'completed') statusClass = 'bg-gray-100 text-gray-600';

  return (
    <Link to={'/sessions/' + session._id} className="block bg-white rounded-xl shadow-sm hover:shadow-md transition p-5 border border-gray-100">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">{session.category}</span>
        <span className={'text-xs px-2 py-0.5 rounded-full font-medium ' + statusClass}>{session.status}</span>
      </div>
      <h3 className="font-semibold text-gray-900 text-lg mb-1">{session.title}</h3>
      <p className="text-gray-500 text-sm line-clamp-2 mb-3">{session.description}</p>
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>by {session.mentorName}</span>
        <div className="flex gap-3">
          <span>{session.participants ? session.participants.length : 0}/{session.maxParticipants} joined</span>
          <span>{session.date ? new Date(session.date).toLocaleDateString() : '—'}</span>
        </div>
      </div>
    </Link>
  );
}
