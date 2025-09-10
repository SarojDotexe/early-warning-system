import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import RiskBadge from '../components/RiskBadge';

// Mock data for NE India districts
const neDistrictsData = [
  { district: 'Kamrup', state: 'Assam', villages: 45, green: 40, orange: 4, red: 1, totalCases: 12 },
  { district: 'Dibrugarh', state: 'Assam', villages: 38, green: 35, orange: 2, red: 1, totalCases: 8 },
  { district: 'Imphal West', state: 'Manipur', villages: 32, green: 28, orange: 3, red: 1, totalCases: 15 },
  { district: 'East Khasi Hills', state: 'Meghalaya', villages: 41, green: 36, orange: 4, red: 1, totalCases: 11 },
  { district: 'Aizawl', state: 'Mizoram', villages: 28, green: 26, orange: 2, red: 0, totalCases: 3 },
  { district: 'Dimapur', state: 'Nagaland', villages: 35, green: 31, orange: 3, red: 1, totalCases: 9 },
];

const diseaseData = [
  { name: 'Diarrhea', cases: 45, color: '#3b82f6' },
  { name: 'Cholera', cases: 12, color: '#ef4444' },
  { name: 'Typhoid', cases: 18, color: '#f59e0b' },
  { name: 'Hepatitis A', cases: 8, color: '#8b5cf6' },
];

export default function OfficerDashboard() {
  const { t } = useTranslation();
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [viewMode, setViewMode] = useState('overview'); // 'overview', 'map', 'alerts'

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{t('officer.title')} | {t('app.windowTitle')}</title>
      </Helmet>

      {/* Header */}
      <div className="card">
        <div className="card-body">
          <h1 className="text-xl font-bold">{t('officer.welcome')}</h1>
          <p className="text-gray-600">{t('officer.welcomeDesc')}</p>
          
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div className="text-center p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="text-2xl font-bold text-green-600">178</div>
              <div className="text-gray-600">Safe Villages</div>
            </div>
            <div className="text-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">18</div>
              <div className="text-gray-600">At Risk Villages</div>
            </div>
            <div className="text-center p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="text-2xl font-bold text-red-600">5</div>
              <div className="text-gray-600">Alert Villages</div>
            </div>
            <div className="text-center p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">83</div>
              <div className="text-gray-600">Total Cases</div>
            </div>
          </div>
        </div>
      </div>

      {/* View Mode Tabs */}
      <div className="card">
        <div className="border-b border-gray-200">
          <nav className="flex px-6 py-3">
            {[
              { id: 'overview', label: t('officer.overview'), icon: '📊' },
              { id: 'map', label: t('officer.mapView'), icon: '🗺️' },
              { id: 'alerts', label: t('officer.alerts'), icon: '🚨' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setViewMode(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg mr-4 ${
                  viewMode === tab.id ? 'bg-primary-100 text-primary-700' : 'text-gray-600 hover:text-primary-700'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="card-body">
          {viewMode === 'overview' && (
            <div className="space-y-6">
              {/* Districts Table */}
              <div>
                <h3 className="text-lg font-semibold mb-4">{t('officer.districtOverview')}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2">District</th>
                        <th className="text-left py-2">State</th>
                        <th className="text-left py-2">Villages</th>
                        <th className="text-left py-2">Safe</th>
                        <th className="text-left py-2">At Risk</th>
                        <th className="text-left py-2">Alert</th>
                        <th className="text-left py-2">Total Cases</th>
                        <th className="text-left py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {neDistrictsData.map((district) => (
                        <tr key={district.district} className="border-b border-gray-100">
                          <td className="py-2 font-medium">{district.district}</td>
                          <td className="py-2">{district.state}</td>
                          <td className="py-2">{district.villages}</td>
                          <td className="py-2">
                            <span className="status-green">{district.green}</span>
                          </td>
                          <td className="py-2">
                            <span className="status-orange">{district.orange}</span>
                          </td>
                          <td className="py-2">
                            <span className="status-red">{district.red}</span>
                          </td>
                          <td className="py-2">{district.totalCases}</td>
                          <td className="py-2">
                            <button
                              onClick={() => setSelectedDistrict(district)}
                              className="btn-secondary"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-base font-semibold mb-3">{t('officer.casesByDistrict')}</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={neDistrictsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="district" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="totalCases" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div>
                  <h4 className="text-base font-semibold mb-3">{t('officer.diseaseDistribution')}</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie dataKey="cases" data={diseaseData} cx="50%" cy="50%" outerRadius={60} label>
                        {diseaseData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {viewMode === 'map' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">{t('officer.interactiveMap')}</h3>
              <div className="bg-gray-100 rounded-lg p-8 text-center">
                <div className="text-4xl mb-4">🗺️</div>
                <p className="text-gray-600 mb-4">
                  {t('officer.mapPlaceholder')}
                </p>
                <div className="inline-flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-risk-green rounded-full"></div>
                    <span>Safe</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-risk-orange rounded-full"></div>
                    <span>At Risk</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-risk-red rounded-full"></div>
                    <span>Alert</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {viewMode === 'alerts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{t('officer.earlyWarningAlerts')}</h3>
                <button className="btn-primary">{t('officer.createAlert')}</button>
              </div>
              
              <div className="space-y-3">
                {[
                  { id: 1, type: 'outbreak_risk', severity: 'high', village: 'Demo Village, Kamrup', message: 'High outbreak risk detected', time: '2 hours ago' },
                  { id: 2, type: 'water_quality', severity: 'medium', village: 'Test Village, Dibrugarh', message: 'Water quality issues reported', time: '5 hours ago' },
                  { id: 3, type: 'seasonal', severity: 'low', village: 'Sample Village, Imphal West', message: 'Monsoon season precautions', time: '1 day ago' },
                ].map((alert) => (
                  <div key={alert.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <RiskBadge level={alert.severity === 'high' ? 'red' : alert.severity === 'medium' ? 'orange' : 'green'} />
                        <span className="font-medium">{alert.village}</span>
                      </div>
                      <span className="text-xs text-gray-500">{alert.time}</span>
                    </div>
                    <p className="text-sm text-gray-700">{alert.message}</p>
                    <div className="mt-3 flex gap-2">
                      <button className="btn-primary">{t('officer.viewDetails')}</button>
                      <button className="btn-secondary">{t('officer.sendAlert')}</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* District Detail Modal */}
      {selectedDistrict && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">{selectedDistrict.district}, {selectedDistrict.state}</h3>
                <button onClick={() => setSelectedDistrict(null)} className="text-gray-400 hover:text-gray-600">✕</button>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <span className="font-medium">Total Villages:</span> {selectedDistrict.villages}
                </div>
                <div>
                  <span className="font-medium">Total Cases:</span> {selectedDistrict.totalCases}
                </div>
                <div>
                  <span className="font-medium">Safe Villages:</span> <span className="text-risk-green">{selectedDistrict.green}</span>
                </div>
                <div>
                  <span className="font-medium">At Risk Villages:</span> <span className="text-risk-orange">{selectedDistrict.orange}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button className="btn-primary">{t('officer.exportCSV')}</button>
                <button className="btn-secondary">{t('officer.sendResources')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
