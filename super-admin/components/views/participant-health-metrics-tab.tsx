"use client"

export function ParticipantHealthMetricsTab() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h3 className="font-bold text-gray-900">Vitals Signs History</h3>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm text-gray-700">Blood Pressure Readings</h4>
          <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">Improving</span>
        </div>

        <div className="space-y-2">
           <ReadingRow date="Feb 19" value="128/82 mmHg" time="08:30 AM" />
           <ReadingRow date="Feb 19" value="128/82 mmHg" time="08:30 AM" />
           <ReadingRow date="Feb 19" value="128/82 mmHg" time="08:30 AM" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <h4 className="font-bold text-sm text-gray-700">Weight Progress</h4>
        
        <div className="flex items-center justify-between bg-blue-50/50 rounded-xl p-4">
           <div>
              <p className="text-xs text-gray-500 mb-1">Current</p>
              <p className="text-xl font-bold text-gray-900">82.5 kg</p>
           </div>
           <div className="text-right">
              <p className="text-xs text-gray-500 mb-1">Baseline</p>
              <p className="text-xl font-bold text-gray-900">85.4 kg</p>
           </div>
        </div>
      </div>
    </div>
  )
}

function ReadingRow({ date, value, time }: { date: string, value: string, time: string }) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50/50 rounded-lg text-sm">
      <span className="font-medium text-gray-500">{date}</span>
      <span className="font-bold text-gray-900">{value}</span>
      <span className="font-medium text-gray-400">{time}</span>
    </div>
  )
}
