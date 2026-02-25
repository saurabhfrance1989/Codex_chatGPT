import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const SavingsChart = ({ data = [] }) => (
  <div className="card">
    <h3>25-Year Cumulative Savings</h3>
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="savingsGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.1} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="year" />
        <YAxis />
        <Tooltip />
        <Area type="monotone" dataKey="cumulativeSavings" stroke="#1d4ed8" fillOpacity={1} fill="url(#savingsGradient)" />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

export default SavingsChart;
