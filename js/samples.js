/**
 * NeuroRead Benchmark Academic Documents
 * Realistic high-density excerpts for testing cognitive load reduction.
 */

export const SAMPLES = {
  biology: {
    title: "Cellular Respiration & Mitochondrial Phosphorylation",
    domain: "Biochemistry & Cellular Biology",
    rawText: `Cellular respiration constitutes the metabolic pathway through which eukaryotic organisms convert biochemical energy from nutrients into adenosine triphosphate (ATP), subsequently releasing waste products. The overarching catabolic reactions encompass glycolysis, the tricarboxylic acid cycle, and oxidative phosphorylation. 

Within the specialized inner mitochondrial membrane, high-energy electrons transferred from NADH and FADH2 traverse an electron transport chain. Consequently, protons are actively pumped from the mitochondrial matrix into the intermembrane space, generating a formidable electrochemical proton gradient. 

During the culminating stage of chemiosmosis, protons re-enter the mitochondrial matrix through ATP synthase complexes. This rotational kinetic mechanism drives the enzymatic phosphorylation of adenosine diphosphate (ADP) into high-energy ATP molecules, supplying metabolic kinetic energy for cellular homeostasis.`
  },

  physics: {
    title: "Quantum Superposition & Wave-Particle Duality",
    domain: "Theoretical Physics",
    rawText: `In quantum mechanics, the principle of superposition postulates that any two or more valid physical states can be combined linearly to yield another legitimate quantum state. Until an irreversible measurement or environmental decoherence occurs, a quantum entity, such as an isolated photon or electron, remains in an indeterminate linear combination of eigenstates.

This conceptual framework is intrinsically connected to wave-particle duality, famously demonstrated through the double-slit interference experiment. When unobserved, single quantum particles produce constructive and destructive interference fringes characteristic of continuous waves. 

However, introducing a detector at either slit collapses the indeterminate wave function, forcing the quantum system to manifest as localized discrete corpuscular particles. This non-intuitive dichotomy challenges classical determinism and underpins modern quantum computing paradigms.`
  },

  history: {
    title: "Economic Catalysts of the Industrial Revolution",
    domain: "Socioeconomic History",
    rawText: `The Industrial Revolution marked an epochal transition from agrarian handicraft economies to mechanized industrial production, commencing in Great Britain during the late eighteenth century. A confluence of technological innovations, notably the commercialization of the Watt steam engine and mechanized textile spinning, catalyzed unprecedented productivity surges.

Furthermore, rapid demographic shifts and agrarian enclosures spurred mass urbanization, compelling rural laborers to migrate toward nascent factory hubs like Manchester and Birmingham. This rapid urban concentration exacerbated public sanitation crises, child labor exploitation, and acute socioeconomic stratification.

Simultaneously, the development of interconnected railway networks and maritime steam navigation dramatically reduced global transit frictions. Consequently, these structural disruptions fostered the emergence of modern industrial capitalism, labor union mobilization, and sweeping constitutional reforms.`
  },

  legal: {
    title: "Software Service Agreement & Mutual Indemnity",
    domain: "Contract Law & Intellectual Property",
    rawText: `The Service Provider shall defend, indemnify, and hold harmless the Client and its officers, directors, and employees against any third-party claims, liabilities, losses, damages, or reasonable legal expenses arising from allegations that the provided software infringes any patent, copyright, or registered trade secret.

Notwithstanding the foregoing indemnity obligations, neither party shall be held liable to the other for indirect, incidental, consequential, special, or punitive damages, including loss of anticipated revenue or commercial goodwill, irrespective of whether such party was apprised of the probability of such damages.

The total aggregate liability of either party arising out of or related to this Agreement, whether founded in contract, tort, or strict liability, shall not exceed the total fees actually paid by Client in the twelve months preceding the operative breach.`
  }
};
