import { Navigate, Route, Routes } from 'react-router-dom'
import { CalculatorScreen } from './CalculatorScreen'
import { DietSetupScreen } from './DietSetupScreen'
import { DietTemplateScreen, GeneratePlanScreen, PlanScreen } from './PlanScreens'
import { ShoppingScreen } from './ShoppingScreen'

/** Las pantallas a las que se llega desde Dietas; la principal está en el menú. */
export default function DietRoutes() {
  return (
    <Routes>
      <Route path="calculadora" element={<CalculatorScreen />} />
      <Route path="planes" element={<DietSetupScreen />} />
      <Route path="generar" element={<GeneratePlanScreen />} />
      <Route path="plantilla/:id" element={<DietTemplateScreen />} />
      <Route path="plan/:id" element={<PlanScreen />} />
      <Route path="plan/:id/compra" element={<ShoppingScreen />} />
      <Route path="*" element={<Navigate to="/dietas" replace />} />
    </Routes>
  )
}
