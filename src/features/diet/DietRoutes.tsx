import { Navigate, Route, Routes } from 'react-router-dom'
import { CalculatorScreen } from './CalculatorScreen'
import { DietScreen } from './DietScreen'
import { DietTemplateScreen, GeneratePlanScreen, PlanScreen } from './PlanScreens'
import { ShoppingScreen } from './ShoppingScreen'

export default function DietRoutes() {
  return (
    <Routes>
      <Route index element={<DietScreen />} />
      <Route path="calculadora" element={<CalculatorScreen />} />
      <Route path="generar" element={<GeneratePlanScreen />} />
      <Route path="plantilla/:id" element={<DietTemplateScreen />} />
      <Route path="plan/:id" element={<PlanScreen />} />
      <Route path="plan/:id/compra" element={<ShoppingScreen />} />
      <Route path="*" element={<Navigate to="/dietas" replace />} />
    </Routes>
  )
}
