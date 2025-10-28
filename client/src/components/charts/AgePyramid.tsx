import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

interface AgePyramidProps {
  data: Array<{
    sex?: string;
    ageBand?: string;
    category: string;
    count: number;
  }>;
  className?: string;
}

export function AgePyramid({ data, className = '' }: AgePyramidProps) {
  const chartData = useMemo(() => {
    // Check if we have sex-disaggregated data
    const hasSexData = data.some(d => d.sex && d.ageBand);
    
    if (!hasSexData) {
      // Single-sided chart: just age bands without sex breakdown
      const ageGroups = new Map<string, number>();
      
      data.forEach(item => {
        const band = item.ageBand || item.category;
        ageGroups.set(band, (ageGroups.get(band) || 0) + item.count);
      });
      
      return Array.from(ageGroups.entries())
        .map(([ageBand, count]) => ({
          ageBand,
          male: 0,
          female: count,
        }))
        .sort((a, b) => {
          // Sort by age band (extract starting number)
          const aNum = parseInt(a.ageBand.match(/\d+/)?.[0] || '0');
          const bNum = parseInt(b.ageBand.match(/\d+/)?.[0] || '0');
          return aNum - bNum;
        });
    }
    
    // Symmetric pyramid: group by age band and sex
    const ageGroups = new Map<string, { male: number; female: number }>();
    
    data.forEach(item => {
      if (!item.sex || !item.ageBand) return;
      
      const band = item.ageBand;
      const sex = item.sex.toLowerCase();
      
      if (!ageGroups.has(band)) {
        ageGroups.set(band, { male: 0, female: 0 });
      }
      
      const group = ageGroups.get(band)!;
      if (sex === 'male') {
        group.male = item.count;
      } else if (sex === 'female') {
        group.female = item.count;
      }
    });
    
    return Array.from(ageGroups.entries())
      .map(([ageBand, counts]) => ({
        ageBand,
        male: -counts.male, // Negative for left side of pyramid
        female: counts.female,
      }))
      .sort((a, b) => {
        // Sort by age band (extract starting number)
        const aNum = parseInt(a.ageBand.match(/\d+/)?.[0] || '0');
        const bNum = parseInt(b.ageBand.match(/\d+/)?.[0] || '0');
        return bNum - aNum; // Descending order (oldest at top)
      });
  }, [data]);

  const hasSexData = data.some(d => d.sex && d.ageBand);
  const maxValue = useMemo(() => {
    return Math.max(
      ...chartData.map(d => Math.abs(d.male)),
      ...chartData.map(d => d.female)
    );
  }, [chartData]);

  // Custom tooltip to show positive values
  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;

    const data = payload[0].payload;
    
    return (
      <div className="bg-card border border-border rounded-md p-3 shadow-lg">
        <p className="font-semibold text-sm mb-2">{data.ageBand}</p>
        {hasSexData && (
          <>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-sm bg-[hsl(var(--chart-1))]" />
              <span className="text-muted-foreground">Male:</span>
              <span className="font-medium">{Math.abs(data.male).toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2 text-xs mt-1">
              <div className="w-3 h-3 rounded-sm bg-[hsl(var(--chart-2))]" />
              <span className="text-muted-foreground">Female:</span>
              <span className="font-medium">{data.female.toLocaleString()}</span>
            </div>
          </>
        )}
        {!hasSexData && (
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-sm bg-[hsl(var(--chart-2))]" />
            <span className="text-muted-foreground">Count:</span>
            <span className="font-medium">{data.female.toLocaleString()}</span>
          </div>
        )}
      </div>
    );
  };

  if (chartData.length === 0) {
    return (
      <div className={`flex items-center justify-center h-64 text-muted-foreground ${className}`}>
        No age band data available
      </div>
    );
  }

  return (
    <div className={className} data-testid="chart-age-pyramid">
      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            type="number"
            domain={[-maxValue * 1.1, maxValue * 1.1]}
            tickFormatter={(value) => Math.abs(value).toLocaleString()}
            className="text-xs"
          />
          <YAxis
            type="category"
            dataKey="ageBand"
            width={80}
            className="text-xs"
          />
          <Tooltip content={<CustomTooltip />} />
          {hasSexData && (
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              formatter={(value) => {
                if (value === 'male') return 'Male';
                if (value === 'female') return 'Female';
                return value;
              }}
            />
          )}
          {hasSexData && (
            <Bar
              dataKey="male"
              fill="hsl(var(--chart-1))"
              name="male"
              radius={[0, 4, 4, 0]}
              data-testid="bar-male"
            />
          )}
          <Bar
            dataKey="female"
            fill="hsl(var(--chart-2))"
            name="female"
            radius={[4, 0, 0, 4]}
            data-testid="bar-female"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
