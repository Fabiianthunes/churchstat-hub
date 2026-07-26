import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ComboboxIgreja } from '@/components/ui/combobox-igreja';
import { solicitarCadastro, login } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Church, Check, X } from 'lucide-react';

interface Igreja {
  id: string;
  nome: string;
}

const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [igrejas, setIgrejas] = useState<Igreja[]>([]);
  const [selectedIgreja, setSelectedIgreja] = useState<string>('');
  const [signupSenha, setSignupSenha] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const senhaRules = useMemo(() => [
    { label: 'Mínimo 8 caracteres', valid: signupSenha.length >= 8 },
    { label: 'Uma letra maiúscula', valid: /[A-Z]/.test(signupSenha) },
    { label: 'Uma letra minúscula', valid: /[a-z]/.test(signupSenha) },
    { label: 'Um número', valid: /[0-9]/.test(signupSenha) },
  ], [signupSenha]);

  useEffect(() => {
    const fetchIgrejas = async () => {
      const { data, error } = await supabase
        .from('igrejas')
        .select('id, nome')
        .order('nome', { ascending: true });
      
      if (!error && data) {
        setIgrejas(data);
      }
    };
    fetchIgrejas();
  }, []);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const senha = formData.get('senha') as string;

    const { error } = await login(email, senha);

    if (error) {
      toast({
        title: "Erro no login",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Login realizado com sucesso!",
        description: "Redirecionando...",
      });
      navigate('/');
    }

    setIsLoading(false);
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const nome = formData.get('nome') as string;
    const email = formData.get('email') as string;
    const senha = formData.get('senha') as string;

    const { error } = await solicitarCadastro({ 
      nome, 
      email, 
      senha, 
      igreja_id: selectedIgreja || undefined 
    });

    if (error) {
      toast({
        title: "Erro no cadastro",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Solicitação enviada!",
        description: "Aguarde a aprovação do administrador para fazer login.",
      });
      e.currentTarget.reset();
      setSelectedIgreja('');
      setSignupSenha('');
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-secondary to-primary p-4">
      <Card className="w-full max-w-md shadow-elegant">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-accent to-yellow-400 rounded-full flex items-center justify-center shadow-lg">
            <Church className="w-10 h-10 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">Sistema de Estatísticas</CardTitle>
            <CardDescription className="text-muted-foreground">
              Gestão Eclesiástica
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Entrar</TabsTrigger>
              <TabsTrigger value="signup">Solicitar Cadastro</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    name="email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-senha">Senha</Label>
                  <Input
                    id="login-senha"
                    name="senha"
                    type="password"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Entrando..." : "Entrar"}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-nome">Nome Completo</Label>
                  <Input
                    id="signup-nome"
                    name="nome"
                    type="text"
                    placeholder="Seu nome"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-senha">Senha</Label>
                  <Input
                    id="signup-senha"
                    name="senha"
                    type="password"
                    placeholder="••••••••"
                    required
                    minLength={8}
                    value={signupSenha}
                    onChange={(e) => setSignupSenha(e.target.value)}
                  />
                  {signupSenha.length > 0 && (
                    <ul className="space-y-1 mt-2 text-xs">
                      {senhaRules.map((rule) => (
                        <li key={rule.label} className={`flex items-center gap-1.5 ${rule.valid ? 'text-primary' : 'text-muted-foreground'}`}>
                          {rule.valid ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                          {rule.label}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-igreja">Igreja</Label>
                  <ComboboxIgreja
                    id="signup-igreja"
                    igrejas={igrejas}
                    value={selectedIgreja}
                    onValueChange={setSelectedIgreja}
                    placeholder="Pesquisar e selecionar igreja..."
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading} variant="secondary">
                  {isLoading ? "Enviando..." : "Solicitar Cadastro"}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Sua solicitação será analisada por um administrador
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
