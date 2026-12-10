import React, { useState } from 'react';
import { Check, FolderKanban, Plus, Trash2 } from 'lucide-react';
import { PlannerState } from '../types/planner';

interface TasksProjectsViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
}

export const TasksProjectsView: React.FC<TasksProjectsViewProps> = ({ state, setState }) => {
  const [filterCat, setFilterCat] = useState<string>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [newTaskCat, setNewTaskCat] = useState(state.settings.colorCategories[0]?.id || 'cat-1');

  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjDate, setNewProjDate] = useState('');
  const [newProjCat, setNewProjCat] = useState(state.settings.colorCategories[1]?.id || 'cat-2');
  const [stepInputs, setStepInputs] = useState<Record<string, string>>({});

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      quickTasks: [
        {
          id: `qt-${Date.now()}`,
          title: newTaskTitle.trim(),
          dueDate: newTaskDate,
          colorCategoryId: newTaskCat,
          done: false,
        },
        ...prev.quickTasks,
      ],
    }));
    setNewTaskTitle('');
    setNewTaskDate('');
  };

  const toggleTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      quickTasks: prev.quickTasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      quickTasks: prev.quickTasks.filter((t) => t.id !== id),
    }));
  };

  const addProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      projects: [
        {
          id: `proj-${Date.now()}`,
          title: newProjTitle.trim(),
          dueDate: newProjDate,
          colorCategoryId: newProjCat,
          steps: [],
        },
        ...prev.projects,
      ],
    }));
    setNewProjTitle('');
    setNewProjDate('');
  };

  const addProjectStep = (projectId: string) => {
    const text = (stepInputs[projectId] || '').trim();
    if (!text) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, steps: [...p.steps, { id: `st-${Date.now()}`, text, done: false }] }
          : p
      ),
    }));
    setStepInputs((prev) => ({ ...prev, [projectId]: '' }));
  };

  const toggleProjectStep = (projectId: string, stepId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              steps: p.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
            }
          : p
      ),
    }));
  };

  const deleteProject = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
    }));
  };

  const filteredTasks = state.quickTasks.filter(
    (t) => filterCat === 'all' || t.colorCategoryId === filterCat
  );
  const filteredProjects = state.projects.filter(
    (p) => filterCat === 'all' || p.colorCategoryId === filterCat
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DACB] pb-5">
        <div>
          <p className="text-xs font-medium text-[#335C81]">Temel Bölümler · 01</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
            Görevler & Projeler
          </h1>
          <p className="text-sm text-[#70685D] mt-1">
            Adımları ve son tarihleriyle projelerinizi ve günlük yapılacaklarınızı düzenleyin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE4D7] rounded-lg no-print">
          <button
            onClick={() => setFilterCat('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              filterCat === 'all'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Tümü
          </button>
          {state.settings.colorCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCat(cat.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterCat === cat.id
                  ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                  : 'text-[#57524A] hover:text-[#1E1C19]'
              }`}
            >
              <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: cat.hex }} />
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Quick Tasks Column */}
        <section className="lg:col-span-5 bg-white border border-[#E2DACB] rounded-xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-3">
            <h2 className="text-lg font-semibold text-[#1E1C19] font-display">Görev Listesi</h2>
            <span className="text-xs text-[#70685D] font-mono tabular-nums">
              {filteredTasks.filter((t) => t.done).length}/{filteredTasks.length} tamamlandı
            </span>
          </div>

          <form onSubmit={addTask} className="space-y-2.5 no-print">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Yeni görev yazın..."
              className="w-full px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#335C81]"
            />
            <div className="flex flex-wrap gap-2">
              <input
                type="date"
                value={newTaskDate}
                onChange={(e) => setNewTaskDate(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
              />
              <select
                value={newTaskCat}
                onChange={(e) => setNewTaskCat(e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
              >
                {state.settings.colorCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#335C81] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Ekle
              </button>
            </div>
          </form>

          <div className="divide-y divide-[#EFEAE0]">
            {filteredTasks.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#8C8375]">
                Bu kategoride henüz görev bulunmuyor.
              </p>
            ) : (
              filteredTasks.map((task) => {
                const cat = state.settings.colorCategories.find(
                  (c) => c.id === task.colorCategoryId
                );
                return (
                  <div
                    key={task.id}
                    className="py-3 flex items-start justify-between gap-3 group"
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="flex items-start gap-3 text-left flex-1 min-w-0"
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          task.done
                            ? 'bg-[#2D5A47] border-[#2D5A47] text-white'
                            : 'border-[#C5BBA5] bg-[#FAF8F2]'
                        }`}
                      >
                        {task.done && <Check className="w-3 h-3" />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm ${
                            task.done ? 'line-through text-[#A09788]' : 'text-[#1E1C19]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#70685D] mt-0.5">
                          <span
                            className="w-2 h-2 rounded-sm"
                            style={{ backgroundColor: cat?.hex || '#2D5A47' }}
                          />
                          <span>{cat?.name}</span>
                          {task.dueDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{task.dueDate}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                      aria-label="Görevi sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Projects Column */}
        <section className="lg:col-span-7 space-y-5">
          <form
            onSubmit={addProject}
            className="bg-[#FAF8F2] border border-[#E2DACB] rounded-xl p-5 space-y-3 no-print"
          >
            <h2 className="text-base font-semibold text-[#1E1C19] font-display flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[#335C81]" />
              Yeni Proje Oluştur
            </h2>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newProjTitle}
                onChange={(e) => setNewProjTitle(e.target.value)}
                placeholder="Proje adı..."
                className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#335C81]"
              />
              <input
                type="date"
                value={newProjDate}
                onChange={(e) => setNewProjDate(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg"
              />
              <select
                value={newProjCat}
                onChange={(e) => setNewProjCat(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg"
              >
                {state.settings.colorCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-[#335C81] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
              >
                Proje Ekle
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {filteredProjects.map((project) => {
              const cat = state.settings.colorCategories.find(
                (c) => c.id === project.colorCategoryId
              );
              const doneCount = project.steps.filter((s) => s.done).length;
              const pct =
                project.steps.length > 0
                  ? Math.round((doneCount / project.steps.length) * 100)
                  : 0;

              return (
                <div
                  key={project.id}
                  className="bg-white border border-[#E2DACB] rounded-xl p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-[#EFEAE0] pb-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#70685D]">
                        <span
                          className="w-2.5 h-2.5 rounded-sm"
                          style={{ backgroundColor: cat?.hex || '#2D5A47' }}
                        />
                        <span>{cat?.name}</span>
                        {project.dueDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              Son Tarih: {project.dueDate}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-1 text-lg font-semibold text-[#1E1C19] font-display">
                        {project.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono tabular-nums text-[#57524A]">
                        %{pct} ({doneCount}/{project.steps.length})
                      </span>
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                        aria-label="Projeyi sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="h-1.5 w-full bg-[#EFEAE0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#335C81] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="space-y-2">
                    {project.steps.map((step) => (
                      <button
                        key={step.id}
                        onClick={() => toggleProjectStep(project.id, step.id)}
                        className="w-full flex items-center gap-2.5 text-left py-1"
                      >
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                            step.done
                              ? 'bg-[#2D5A47] border-[#2D5A47] text-white'
                              : 'border-[#C5BBA5] bg-[#FAF8F2]'
                          }`}
                        >
                          {step.done && <Check className="w-3 h-3" />}
                        </span>
                        <span
                          className={`text-sm ${
                            step.done ? 'line-through text-[#A09788]' : 'text-[#1E1C19]'
                          }`}
                        >
                          {step.text}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-1 no-print">
                    <input
                      type="text"
                      value={stepInputs[project.id] || ''}
                      onChange={(e) =>
                        setStepInputs((prev) => ({ ...prev, [project.id]: e.target.value }))
                      }
                      onKeyDown={(e) => e.key === 'Enter' && addProjectStep(project.id)}
                      placeholder="Proje adımı ekleyin..."
                      className="flex-1 min-w-0 px-3 py-1.5 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#335C81]"
                    />
                    <button
                      onClick={() => addProjectStep(project.id)}
                      className="px-3 py-1.5 text-xs font-medium bg-[#EFEAE0] text-[#1E1C19] rounded-lg hover:bg-[#E2DACB] whitespace-nowrap shrink-0"
                    >
                      Adım Ekle
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
