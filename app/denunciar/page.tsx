"use client";

export default function DenunciarPage() {
  const denuncias = [
    {
      org: "Ministério Público do Trabalho (MPT)",
      desc: "Denuncie condições de trabalho precárias, abusos trabalhistas e violações de direitos.",
      url: "https://peticionamento.prt.mpt.mp.br/",
      msg: "Sou trabalhador/morador de Volta Redonda e quero denunciar abusos trabalhistas."
    },
    {
      org: "Ministério Público Estadual do RJ",
      desc: "Denúncias ligadas a questões regionais e coletivas no estado do Rio de Janeiro.",
      url: "https://www.mprj.mp.br/cidadao/atendimento",
      msg: "Sou cidadão de Volta Redonda e exijo providências contra violações de direitos coletivos."
    },
    {
      org: "Ministério Público Federal (MPF)",
      desc: "Denúncias que envolvem questões federais, empresas e órgãos da União.",
      url: "http://www.mpf.mp.br/mpfservicos/ouvidoria/formulario",
      msg: "Solicito providências do MPF sobre violações graves que afetam trabalhadores e cidadãos."
    }
  ];

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Denunciar</h1>
      <p className="text-neutral-400">Escolha uma opção abaixo e envie sua denúncia:</p>
      <div className="space-y-4">
        {denuncias.map((d, i) => (
          <div key={i} className="p-4 border border-neutral-700 rounded-lg bg-neutral-900">
            <h2 className="text-xl font-semibold">{d.org}</h2>
            <p className="text-neutral-400 mb-2">{d.desc}</p>
            <div className="flex gap-2">
              <a
                href={d.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Enviar denúncia
              </a>
              <button
                onClick={() => navigator.clipboard.writeText(d.msg)}
                className="px-3 py-2 bg-amber-500 text-black rounded hover:bg-amber-600"
              >
                Copiar mensagem
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}