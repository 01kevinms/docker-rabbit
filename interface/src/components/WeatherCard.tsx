import type { JSX } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./card";

interface WeatherCardProps {
  title: string;
  value: string | number;
  icon?: JSX.Element;
}

export function WeatherCard({ title, value, icon }: WeatherCardProps) {
  return (
    <Card className="flex items-center p-4">
      {icon && <div className="mr-4">{icon}</div>}
      <CardContent>
        <CardHeader>
          <CardTitle className="text-sm">{title}</CardTitle>
        </CardHeader>
        <div className="text-xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}
